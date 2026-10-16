'use strict';

const path = require('path');
const { requireAccount } = require('./_shared');
const SHOP = require(path.join(__dirname, '..', '..', 'config', 'shop.json'));
const CATALOG = Array.isArray(SHOP.items) ? SHOP.items : [];

const POOL_A = [905032001, 905032002, 905032003, 905032004, 905032005, 905032006, 906032001, 906032002, 906032003, 906032004];
const POOL_B = [905032006, 906032009, 906032008, 906032007, 906032006, 906032005, 906032004, 906032003, 905032005, 905032004];

function n(v, d = 0) {
  const x = Number(v);
  return Number.isFinite(x) ? x : d;
}

function shopEntry(itemId) {
  return CATALOG.find(x => n(x && x.item_id) === itemId) || null;
}

function makeItem(itemId, poolId, sort, purchases) {
  const src = shopEntry(itemId);
  const base = Math.max(1, n(src && src.gems_price, 1000));
  const storeId = n(src && src.store_id, 32000 + sort);
  const purchased = n(purchases[String(storeId)], 0);
  return {
    store_id: storeId,
    mystery_shop_pool_id: poolId,
    sort_id: sort,
    item_id: itemId,
    award_time: 0,
    gems_price: base,
    limited_purchase_times: 5,
    reward_cdn: '',
    share_cdn: '',
    purchased_cnt: purchased,
    discount_price: Math.max(1, Math.floor(base * 0.2))
  };
}

function state(account) {
  if (!account.mystery_shop || typeof account.mystery_shop !== 'object') account.mystery_shop = {};
  if (!account.mystery_shop.purchases || typeof account.mystery_shop.purchases !== 'object') account.mystery_shop.purchases = {};
  return account.mystery_shop;
}

function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const poolId = Number(req && req.pool_id) === 2 ? 2 : 1;
  const s = state(account);
  const ids = poolId === 2 ? POOL_B : POOL_A;
  const normal_reward_list = ids.map((id, i) => makeItem(id, poolId, i + 1, s.purchases));
  const superId = poolId === 1 ? 906032009 : 905032006;
  const superReward = makeItem(superId, poolId, 0, s.purchases);

  ctx.logger.info(`[mystery] GetMysteryPoolInfo uid=${account.uid} shop=${Number(req && req.shop_id) || 1} pool=${poolId} items=${normal_reward_list.length} super=${superId}`);

  return {
    account_id: Number(account.uid) || 0,
    normal_reward_list,
    super_reward: superReward,
    pool_desc_list: [{
      pool_id: poolId,
      unlock_amount: 5000,
      switch_amount: 1000,
      shop_cdn: '',
      switch_cdn: '',
      cost_gems: 99,
      pool_center_cdn: ''
    }]
  };
}

module.exports = {
  endpoint: 'GetMysteryPoolInfo',
  reqType: 'CSGetMysteryPoolInfoReq',
  resType: 'CSGetMysteryPoolInfoRes',
  handler
};
