'use strict';

const { requireAccount } = require('./_shared');

const TOKEN_ID = 1368;
const DIAMOND_REWARD = 599;
const ITEM_REWARDS = [906032009, 905032006];

function ensure(account) {
  if (!account.hoodedkiller_b || typeof account.hoodedkiller_b !== 'object') {
    account.hoodedkiller_b = {};
  }
  const h = account.hoodedkiller_b;
  if (!Array.isArray(h.assassinate_infos)) h.assassinate_infos = [];
  return h;
}

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isSafeInteger(n) ? n : fallback;
}

function ensureBag(account) {
  if (!account.backpack || typeof account.backpack !== 'object') {
    account.backpack = { items: [] };
  }
  if (!Array.isArray(account.backpack.items)) account.backpack.items = [];
  return account.backpack.items;
}

function addItem(account, itemId, amount) {
  const items = ensureBag(account);
  let item = items.find((x) => Number(x && x.id) === itemId);
  if (!item) {
    item = {
      id: itemId,
      cnt: 0,
      expire_time: 0,
      left_use_times: -1,
      history_owned_cnt: 0,
      left_expire_time: 0,
      item_status: 1
    };
    items.push(item);
  }
  item.cnt = Number(item.cnt || 0) + amount;
  item.history_owned_cnt = Number(item.history_owned_cnt || 0) + amount;
  return item;
}

function addGems(account, amount) {
  const before = Number(account.gems || 0);
  const after = before + amount;
  account.gems = after;
  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.gems = after;
  return { before, after };
}

function itemDelta(id, cnt) {
  return {
    id,
    cnt,
    expire_time: 0,
    left_use_times: -1,
    history_owned_cnt: cnt,
    left_expire_time: 0,
    item_status: 1
  };
}

function emptyResponse() {
  return {
    sword_times: 0,
    sleeve_arrow_times: 0,
    escaped_time: 0,
    is_dead: false,
    exchange_change_data: {
      trans_id: 0,
      add_item_list: [],
      del_item_list: [],
      coins_delta: 0,
      gems_delta: 0,
      gop_gems_delta: 0,
      reason: 147,
      sub_reason: 0,
      gop_gems: 0,
      gop_total_topup: 0,
      gop_total_free: 0,
      exchangeAward: [],
      check_bundle: false
    }
  };
}

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const targetId = num(reqObj && reqObj.target_id, 0);
  const weaponType = num(reqObj && reqObj.weapon_type, 0);

  if (!targetId || (weaponType !== 1 && weaponType !== 2)) {
    return emptyResponse();
  }

  const h = ensure(account);
  let info = h.assassinate_infos.find((x) => num(x.target_id) === targetId);

  if (!info) {
    info = {
      target_id: targetId,
      sword_times: 0,
      sleeve_arrow_times: 0,
      success_at: 0,
      is_dead: false
    };
    h.assassinate_infos.push(info);
  }

  if (weaponType === 2) info.sword_times += 1;
  if (weaponType === 1) info.sleeve_arrow_times += 1;

  // A target can only be successfully eliminated once.
  const firstSuccess = !info.is_dead;
  info.success_at = Math.floor(Date.now() / 1000);
  info.is_dead = true;

  const add_item_list = [];
  let gemsDelta = 0;

  if (firstSuccess) {
    addItem(account, TOKEN_ID, 1);
    for (const id of ITEM_REWARDS) addItem(account, id, 1);

    add_item_list.push(itemDelta(TOKEN_ID, 1));
    for (const id of ITEM_REWARDS) add_item_list.push(itemDelta(id, 1));

    const gems = addGems(account, DIAMOND_REWARD);
    gemsDelta = DIAMOND_REWARD;

    if (ctx.logger) {
      ctx.logger.info(
        `[HoodedkillerB] WIN uid=${account.uid} target=${targetId} +${DIAMOND_REWARD} gems ${gems.before}->${gems.after} +items=${ITEM_REWARDS.join(',')}`
      );
    }
  }

  ctx.savePlayer();

  return {
    sword_times: info.sword_times,
    sleeve_arrow_times: info.sleeve_arrow_times,
    escaped_time: 0,
    is_dead: true,
    exchange_change_data: {
      trans_id: Math.floor(Date.now() / 1000),
      add_item_list,
      del_item_list: [],
      coins_delta: 0,
      gems_delta: gemsDelta,
      gop_gems_delta: 0,
      reason: 147,
      sub_reason: 1,
      gop_gems: 0,
      gop_total_topup: 0,
      gop_total_free: 0,
      exchangeAward: [],
      check_bundle: false
    }
  };
}

module.exports = {
  endpoint: 'HoodedkillerBAssassinate',
  reqType: 'CSHoodedkillerBAssassinateReq',
  resType: 'CSHoodedkillerBAssassinateRes',
  handler
};
