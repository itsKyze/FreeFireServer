'use strict';

const { requireAccount } = require('./_shared');

function ensure(account) {
  if (!account.hoodedkiller_b || typeof account.hoodedkiller_b !== 'object') {
    account.hoodedkiller_b = {};
  }
  const h = account.hoodedkiller_b;
  if (!Array.isArray(h.assassinate_infos)) h.assassinate_infos = [];
  return h;
}


function ensureToken(account) {
  if (!account.backpack || typeof account.backpack !== 'object') account.backpack = { items: [] };
  if (!Array.isArray(account.backpack.items)) account.backpack.items = [];
  let item = account.backpack.items.find((x) => Number(x && x.id) === 1368);
  if (!item) {
    item = { id: 1368, cnt: 1, expire_time: 0, history_owned_cnt: 1, left_use_times: -1, left_expire_time: 0, item_status: 1 };
    account.backpack.items.push(item);
    return true;
  }
  return false;
}

function handler(_reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const h = ensure(account);
  if (ensureToken(account)) ctx.savePlayer();
  return {
    assassinate_infos: h.assassinate_infos.map((x) => ({
      target_id: Number(x.target_id) || 0,
      sword_times: Number(x.sword_times) || 0,
      sleeve_arrow_times: Number(x.sleeve_arrow_times) || 0,
      success_at: Number(x.success_at) || 0,
      is_dead: !!x.is_dead
    }))
  };
}

module.exports = {
  endpoint: 'GetHoodedkillerBInfo',
  reqType: null,
  resType: 'CSGetHoodedkillerBInfoRes',
  handler
};
