'use strict';

/**
 * Free Fire 1.69.1 Clan Sign-In
 *
 * 0xC7 ClanSignIn                  -> CSClanSignInRes
 * 0xC9 GetClanSignInRewardsByLevel -> CSClanSignInRes
 * 0xCA ClaimSignInReward           -> Empty
 *
 * The important part for the client is the reward status:
 *   0 = NOT_SIGNED
 *   1 = SIGNED     (today is available to claim)
 *   2 = CLAIMED
 *
 * The previous implementation returned 0 for every unclaimed day. The client
 * therefore displayed "Not implemented!" when the reward card was pressed.
 */

const { getRepo } = require('../db/repo');
const { requireAccount, nowSecs } = require('./_shared');

const DAILY_GEMS = 50000;
const DAYS = 7;
const DAY = 86400;
const MIN_CLAN_DAYS = 1;

function utcDay(sec) {
  return Math.floor(Number(sec) / DAY) * DAY;
}

// .NET/System.DayOfWeek: Sunday=0 ... Saturday=6.
function weekDay(sec) {
  return new Date(utcDay(sec) * 1000).getUTCDay();
}

function hasClan(account) {
  return Number(account?.clan_id || account?.clan?.id || 0) > 0;
}

function clanLevel(account) {
  return Math.max(1, Number(
    account?.clan?.level ?? account?.clan_level ?? 1
  ) || 1);
}

function normalizeState(account) {
  if (!account.clan_sign_in || typeof account.clan_sign_in !== 'object') {
    account.clan_sign_in = {};
  }
  const s = account.clan_sign_in;
  if (!Array.isArray(s.claimed)) s.claimed = [];
  s.claimed = [...new Set(s.claimed.map(Number).filter(
    d => Number.isInteger(d) && d >= 0 && d <= 6
  ))].sort((a, b) => a - b);
  return s;
}

async function memberJoinAt(account) {
  const clanId = Number(account?.clan_id || account?.clan?.id || 0);
  if (!clanId) return 0;

  try {
    const repo = getRepo();
    if (typeof repo.getClanMembersWithAccounts === 'function') {
      const rows = await repo.getClanMembersWithAccounts(clanId);
      const me = rows.find(r => Number(r.account_id) === Number(account.uid));
      if (me) return Number(me.joined_at || 0);
    }
  } catch (_) {}

  return Number(
    account.join_at ||
    account.clan_join_at ||
    account.clan?.join_at ||
    0
  );
}

async function eligible(account, now) {
  const joined = await memberJoinAt(account);
  // If legacy account data has no joined_at, do not lock the feature forever.
  if (!joined) return true;
  return utcDay(now) - utcDay(joined) >= MIN_CLAN_DAYS * DAY;
}

function rewardItem(account, weekday, status) {
  return {
    desc: {
      sign_in_group: 1,
      clan_level: clanLevel(account),
      weekday,
      award: {
        award_type: 3,
        award_id: 0,
        award_num: DAILY_GEMS,
        award_max_num: DAILY_GEMS,
        award_expire_time: 0
      }
    },
    status
  };
}

async function makeResponse(account, now) {
  const s = normalizeState(account);
  const today = weekDay(now);
  const canClaim = await eligible(account, now);

  const rewards = Array.from({ length: DAYS }, (_, d) => {
    let status = 0; // NOT_SIGNED
    if (s.claimed.includes(d)) status = 2; // CLAIMED
    else if (canClaim && d === today) status = 1; // SIGNED / claimable
    return rewardItem(account, d, status);
  });

  return {
    rewards,
    // The client uses this only for the initial/newcomer presentation.
    is_newcomer: !canClaim
  };
}

async function clanSignIn(_req, ctx) {
  const account = requireAccount(ctx);
  if (!account || !hasClan(account)) return {};
  return makeResponse(account, nowSecs());
}

async function getClanSignInRewardsByLevel(_req, ctx) {
  const account = requireAccount(ctx);
  if (!account || !hasClan(account)) return {};
  return makeResponse(account, nowSecs());
}

async function claimSignInReward(_req, ctx) {
  const account = requireAccount(ctx);
  if (!account || !hasClan(account)) return {};

  const now = nowSecs();
  const s = normalizeState(account);
  const today = weekDay(now);

  if (!(await eligible(account, now))) {
    ctx.logger.warn(`[ClanSignIn] uid=${account.uid} not eligible: clan membership < 3 days`);
    return {};
  }

  if (s.claimed.includes(today)) {
    ctx.logger.info(`[ClanSignIn] uid=${account.uid} weekday=${today} already claimed`);
    return {};
  }

  const before = Number(account.gems || 0);
  const after = before + DAILY_GEMS;
  account.gems = after;
  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.gems = after;

  s.claimed.push(today);
  s.claimed.sort((a, b) => a - b);
  s.last_claim_at = now;
  s.last_weekday = today;
  s.last_reward = DAILY_GEMS;

  ctx.savePlayer();
  ctx.logger.info(`[ClanSignIn] uid=${account.uid} weekday=${today} +${DAILY_GEMS} gems total=${after}`);
  return {};
}

module.exports = {
  endpoints: [
    { endpoint: 'ClanSignIn', reqType: null, resType: 'CSClanSignInRes', handler: clanSignIn },
    { endpoint: 'GetClanSignInRewardsByLevel', reqType: 'CSGetClanSignInRewardsByLevelReq', resType: 'CSClanSignInRes', handler: getClanSignInRewardsByLevel },
    { endpoint: 'ClaimSignInReward', reqType: null, resType: 'Empty', handler: claimSignInReward }
  ]
};
