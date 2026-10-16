/**
 * ClaimFreshSigninRewards
 *
 * CSClaimFreshSigninRewardsReq { day } -> Empty
 *
 * The client first requests GetAccountFreshInfo, then claims the selected day.
 * Grant is persisted in the account JSON state, so repeating the same request
 * cannot grant diamonds twice.
 */
'use strict';

const { requireAccount, nowSecs } = require('./_shared');

const DAY = 24 * 60 * 60;
const CYCLE_DAYS = 7;
const DAILY_GEMS = 1500;
const WEEKLY_BONUS_GEMS = 1000;

function startOfUtcDay(sec) {
  return Math.floor(sec / DAY) * DAY;
}

function normalize(account, now) {
  if (!account.fresh_info || typeof account.fresh_info !== 'object') {
    account.fresh_info = {};
  }
  const s = account.fresh_info;
  const today = startOfUtcDay(now);

  if (!Number.isFinite(Number(s.cycle_start)) ||
      today < Number(s.cycle_start) ||
      today >= Number(s.cycle_start) + CYCLE_DAYS * DAY) {
    s.cycle_start = today;
    s.signed_days = [];
  }

  if (!Array.isArray(s.signed_days)) s.signed_days = [];
  s.signed_days = [...new Set(
    s.signed_days.map(Number).filter(d => Number.isInteger(d) && d >= 1 && d <= 7)
  )];

  return s;
}

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const now = nowSecs();
  const s = normalize(account, now);
  const requestedDay = Number(reqObj && reqObj.day || 0);
  const elapsed = Math.floor((startOfUtcDay(now) - Number(s.cycle_start)) / DAY);
  const currentDay = Math.max(1, Math.min(CYCLE_DAYS, elapsed + 1));

  if (requestedDay !== currentDay) {
    ctx.logger.warn(
      `[fresh] ClaimFreshSigninRewards uid=${account.uid} rejected day=${requestedDay}, current=${currentDay}`
    );
    return {};
  }

  if (s.signed_days.includes(requestedDay)) {
    ctx.logger.info(
      `[fresh] ClaimFreshSigninRewards uid=${account.uid} already claimed day=${requestedDay}`
    );
    return {};
  }

  const gems = DAILY_GEMS + (requestedDay === CYCLE_DAYS ? WEEKLY_BONUS_GEMS : 0);

  account.gems = Number(account.gems || 0) + gems;
  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.gems = Number(account.wallet.gems || 0) + gems;

  // Keep the denormalized account.gems and wallet.gems equal when wallet existed
  // independently before this claim.
  account.wallet.gems = account.gems;

  s.signed_days.push(requestedDay);
  s.signed_days.sort((a, b) => a - b);
  s.day = currentDay;
  s.expire_time = Number(s.cycle_start) + CYCLE_DAYS * DAY;

  ctx.savePlayer();

  ctx.logger.info(
    `[fresh] ClaimFreshSigninRewards uid=${account.uid} day=${requestedDay} ` +
    `+${gems} gems total=${account.gems}`
  );

  // endpoint_map.json declares Empty response for cmd=54.
  return {};
}

module.exports = {
  endpoint: 'ClaimFreshSigninRewards',
  reqType: 'CSClaimFreshSigninRewardsReq',
  resType: 'Empty',
  handler
};
