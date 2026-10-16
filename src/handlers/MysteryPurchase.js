'use strict';

const path = require('path');
const { requireAccount, nowSecs } = require('./_shared');
const SHOP = require(path.join(__dirname, '..', '..', 'config', 'shop.json'));
const CATALOG = Array.isArray(SHOP.items) ? SHOP.items : [];
const ITEM_IDS = new Set([905032001,905032002,905032003,905032004,905032005,905032006,906032001,906032002,906032003,906032004,906032006,906032007,906032008,906032009]);

function n(v, d = 0) { const x = Number(v); return Number.isFinite(x) ? x : d; }
function entry(storeId) { return CATALOG.find(x => n(x && x.store_id) === storeId && ITEM_IDS.has(n(x.item_id))) || null; }
function addItem(a, id, cnt) {
  a.backpack = a.backpack || { items: [] };
  if (!Array.isArray(a.backpack.items)) a.backpack.items = [];
  let x = a.backpack.items.find(v => n(v && v.id) === id);
  if (!x) { x = { id, cnt: 0, expire_time: 0, left_use_times: -1, history_owned_cnt: 0, left_expire_time: 0, item_status: 1 }; a.backpack.items.push(x); }
  x.cnt += cnt; x.history_owned_cnt += cnt;
}
function empty(reason = 0) {
  return { trans_id: nowSecs(), add_item_list: [], del_item_list: [], coins_delta: 0, gems_delta: 0, gop_gems_delta: 0, reason, sub_reason: 0, gop_gems: 0, gop_total_topup: 0, gop_total_free: 0, exchangeAward: [], check_bundle: false };
}
function handler(req, ctx) {
  const a = requireAccount(ctx); if (!a) return {};
  const storeId = n(req && req.store_id);
  const src = entry(storeId);
  const cnt = Math.max(1, Math.min(5, n(req && req.cnt, 1)));
  if (!src) return { data: empty(2), pool_id: n(req && req.pool_id, 1), cost_gems: 0, purchase_count: 0 };

  const base = Math.max(1, n(src.gems_price));
  const price = Math.max(1, Math.floor(base * 0.2));
  const total = price * cnt;
  const gems = Math.max(0, n(a.gems));
  if (gems < total) return { data: empty(2), pool_id: n(req && req.pool_id, 1), cost_gems: 0, purchase_count: 0 };

  a.gems = gems - total;
  a.wallet = a.wallet || {};
  a.wallet.gems = a.gems;
  addItem(a, n(src.item_id), cnt);
  if (!a.mystery_shop || typeof a.mystery_shop !== 'object') a.mystery_shop = {};
  if (!a.mystery_shop.purchases || typeof a.mystery_shop.purchases !== 'object') a.mystery_shop.purchases = {};
  a.mystery_shop.purchases[String(storeId)] = n(a.mystery_shop.purchases[String(storeId)]) + cnt;
  ctx.savePlayer();

  return {
    data: {
      trans_id: nowSecs(),
      add_item_list: [{ id: n(src.item_id), cnt, expire_time: 0, left_use_times: -1, history_owned_cnt: cnt, left_expire_time: 0, item_status: 1 }],
      del_item_list: [], coins_delta: 0, gems_delta: -total, gop_gems_delta: 0,
      reason: 83, sub_reason: storeId, gop_gems: 0, gop_total_topup: 0, gop_total_free: 0,
      exchangeAward: [], check_bundle: false
    },
    pool_id: n(req && req.pool_id, 1), cost_gems: total, purchase_count: cnt
  };
}

module.exports = { endpoint: 'MysteryPurchase', reqType: 'CSMysteryShopPurchaseReq', resType: 'CSMysteryShopPurchaseRes', handler };
