'use strict';
const path = require('path');
const ITEMS = require(path.join(__dirname, '..', '..', 'config', 'items.json')).items || [];
const REWARD_IDS = [
  203000181, 101000001, 101000002, 101000005, 102000001, 102000005
];
const START = 1790640000;
const END = 1828310399;
function nowSec() { return Math.floor(Date.now() / 1000); }
function account(ctx) { return ctx && ctx.account ? ctx.account : null; }
function randomItem() {
  const ids = ITEMS.map(x => Number(x && x.id)).filter(Number.isSafeInteger);
  return ids.length ? ids[Math.floor(Math.random() * ids.length)] : REWARD_IDS[Math.floor(Math.random() * REWARD_IDS.length)];
}
function ensureInventory(a) {
  if (!a.backpack || typeof a.backpack !== 'object') a.backpack = {};
  if (!Array.isArray(a.backpack.items)) a.backpack.items = [];
  return a.backpack.items;
}
function addItem(a, id, amount = 1) {
  const items = ensureInventory(a);
  let row = items.find(x => Number(x && x.id) === Number(id));
  if (!row) {
    row = { id: Number(id), cnt: 0, expire_time: 0, left_use_times: -1, history_owned_cnt: 0, left_expire_time: 0, item_status: 1 };
    items.push(row);
  }
  row.cnt = Math.max(0, Number(row.cnt || 0)) + amount;
  row.history_owned_cnt = Math.max(0, Number(row.history_owned_cnt || 0)) + amount;
  row.item_status = 1;
}
function state(ctx) {
  const a = account(ctx); if (!a) return null;
  if (!a.veteran || typeof a.veteran !== 'object') a.veteran = {};
  const v = a.veteran;
  if (!Array.isArray(v.claimed_rewards)) v.claimed_rewards = [];
  if (!Array.isArray(v.claimed_bundle)) v.claimed_bundle = [];
  if (!Array.isArray(v.confirm_bundle)) v.confirm_bundle = [];
  if (!Array.isArray(v.random_task)) v.random_task = [];
  if (!Array.isArray(v.tasks)) v.tasks = [];
  if (!Array.isArray(v.claimed_task_rewards)) v.claimed_task_rewards = [];
  if (!Array.isArray(v.claimed_big_prizes)) v.claimed_big_prizes = [];
  if (!Array.isArray(v.reward_items) || v.reward_items.length !== 6) v.reward_items = REWARD_IDS.map(() => randomItem());
  if (v.expire_time == null) v.expire_time = END;
  if (v.is_veteran == null) v.is_veteran = true;
  if (v.is_return_login == null) v.is_return_login = true;
  if (v.is_claim_return_prize == null) v.is_claim_return_prize = false;
  if (v.activeness == null) v.activeness = 0;
  if (v.repeated_task_count == null) v.repeated_task_count = 0;
  if (!Array.isArray(v.big_prize_status)) v.big_prize_status = [];
  return v;
}
function save(ctx) { if (ctx && typeof ctx.savePlayer === 'function') ctx.savePlayer(); }
function awardData() { return { items: [], coins: 0, gems: 0, exps: 0, activeness: 0, accelerators: 0 }; }
function taskInfo(v) { return v.tasks.map(t => ({ id: Number(t.id)||0, data: Number(t.data)||0, state: Number(t.state)||0 })); }
function rewardList(v) {
  return v.reward_items.map((itemId, i) => ({
    desc: { region: process.env.SERVER_REGION || 'ME', id: i + 1, award: { award_type: 1, award_id: Number(itemId), award_num: 1 }, cdn_url_key: '' },
    status: v.claimed_rewards.includes(i + 1) ? 2 : 1
  }));
}
function veteranAwards(v) {
  return v.reward_items.map((itemId, i) => ({
    id: i + 1, type: i === 0 ? 1 : 2, term_id: 1, sort_id: i + 1,
    slot_icon: '', activeness_cdt: (i + 1) * 10,
    award: { award_type: 1, award_id: Number(itemId), award_num: 1 }
  }));
}
function grantReward(v, a, id) {
  const index = Number(id) - 1;
  if (index < 0 || index >= v.reward_items.length || v.claimed_rewards.includes(Number(id))) return null;
  const itemId = Number(v.reward_items[index]);
  addItem(a, itemId, 1);
  v.claimed_rewards.push(Number(id));
  return { award_type: 1, award_id: itemId, award_num: 1 };
}
module.exports = { nowSec, account, state, save, awardData, taskInfo, rewardList, veteranAwards, grantReward, START, END };
