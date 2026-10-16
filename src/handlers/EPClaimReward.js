'use strict';

const path = require('path');
const { requireAccount, nowSecs } = require('./_shared');
const { ensureCurrentBadge } = require('../ep/badges');

const ITEMS = require(path.join(__dirname, '..', '..', 'config', 'items.json')).items || [];
const TIER_MIN = 1;
const TIER_MAX = 50;
const MEDAL_IDS = new Set([1001000044, 1001000047]);
const CLAIMED_STATUS = 2;

function inventory(account) {
  if (!account.backpack || typeof account.backpack !== 'object') account.backpack = {};
  if (!Array.isArray(account.backpack.items)) account.backpack.items = [];
  return account.backpack.items;
}

function addItem(account, id, amount = 1) {
  const items = inventory(account);
  let row = items.find(x => Number(x && x.id) === id);
  if (!row) {
    row = { id, cnt: 0, expire_time: 0, left_use_times: -1, history_owned_cnt: 0, left_expire_time: 0, item_status: 1 };
    items.push(row);
  }
  row.cnt = Math.max(0, Number(row.cnt || 0)) + amount;
  row.history_owned_cnt = Math.max(0, Number(row.history_owned_cnt || 0)) + amount;
  row.item_status = 1;
}

function randomRewardItem() {
  const pool = ITEMS.map(x => Number(x && x.id))
    .filter(id => Number.isSafeInteger(id) && id > 0 && !MEDAL_IDS.has(id));
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : 1001000001;
}

function validUnlock(id, isEp, count, ownedPass) {
  if (!Number.isSafeInteger(id) || (isEp !== 0 && isEp !== 1)) return false;
  const tier = isEp === 1 ? id - 100 : id;
  if (tier < TIER_MIN || tier > TIER_MAX) return false;
  if (isEp === 1 && !ownedPass) return false;
  return count >= tier * 5;
}

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const { currentCount: badgeCount } = ensureCurrentBadge(account);
  if (!account.ep_claimed_rewards || typeof account.ep_claimed_rewards !== 'object') account.ep_claimed_rewards = {};

  const requested = Array.isArray(reqObj && reqObj.unlock_reward) ? reqObj.unlock_reward : [];
  const unlocks = reqObj && reqObj.claim_max_reward
    ? Array.from({ length: TIER_MAX - TIER_MIN + 1 }, (_, i) => TIER_MIN + i)
        .flatMap(tier => [{ id: tier, is_ep: 0 }, { id: tier + 100, is_ep: 1 }])
    : requested.map(x => ({ id: Number(x && x.id), is_ep: Number(x && x.is_ep) ? 1 : 0 }));

  const claimed = [];
  for (const reward of unlocks) {
    const id = reward.id;
    const isEp = reward.is_ep;
    const key = `${id}:${isEp}`;
    if (!validUnlock(id, isEp, badgeCount, !!account.elite_pass) || account.ep_claimed_rewards[key]) continue;

    // Every EP reward is represented by one box/item on this private server.
    // Exactly one random item is selected and immediately persisted.
    const itemId = randomRewardItem();
    addItem(account, itemId, 1);
    account.ep_claimed_rewards[key] = nowSecs();
    claimed.push({ id, is_ep: isEp, item_id: itemId });
  }

  if (claimed.length) ctx.savePlayer();
  ctx.logger.info(`[EPClaimReward] uid=${account.uid} badge44=${badgeCount} claimed=${claimed.length}`);
  return {};
}

module.exports = { endpoint: 'EPClaimReward', reqType: 'CSEPClaimRewardReq', resType: 'CSEPClaimRewardRes', handler };
