'use strict';

const path = require('path');
const { requireAccount, nowSecs } = require('./_shared');

const SHOP = require(path.join(__dirname, '..', '..', 'config', 'shop.json'));
const CATALOG = Array.isArray(SHOP.items) ? SHOP.items : [];

// The 1.70.1 protocol contains the complete Mystery Mall wire contract, but this
// server archive has no original Mystery Mall data table. Keep the fallback
// catalogue small and deterministic, using the server's real shop catalogue.
const SHOP_ID_DEFAULT = 1;
const POOL_A = 1;
const POOL_B = 2;
const DISCOUNT_DEFAULT = 50;
const REROLL_PRICE = 100;
const MAX_ITEMS = 8;

function n(v, d = 0) {
  const x = Number(v);
  return Number.isFinite(x) ? x : d;
}

function ensureState(account) {
  if (!account.mystery_shop || typeof account.mystery_shop !== 'object') {
    account.mystery_shop = {};
  }
  const s = account.mystery_shop;
  if (!Number.isSafeInteger(Number(s.shop_id)) || Number(s.shop_id) <= 0) s.shop_id = SHOP_ID_DEFAULT;
  if (!Number.isSafeInteger(Number(s.discount)) || Number(s.discount) <= 0 || Number(s.discount) >= 100) s.discount = DISCOUNT_DEFAULT;
  if (!Number.isSafeInteger(Number(s.pool_id)) || ![POOL_A, POOL_B].includes(Number(s.pool_id))) s.pool_id = POOL_A;
  if (!s.purchases || typeof s.purchases !== 'object') s.purchases = {};
  if (!Number.isSafeInteger(Number(s.reroll_count))) s.reroll_count = 0;
  if (!Number.isSafeInteger(Number(s.created_at))) s.created_at = nowSecs();
  return s;
}

function normalShopId(req) {
  const id = n(req && req.shop_id, SHOP_ID_DEFAULT);
  return Number.isSafeInteger(id) && id > 0 ? id : SHOP_ID_DEFAULT;
}

function makeCatalogue(poolId) {
  // Ignore internal EP records and zero-priced records; Mystery Mall needs
  // concrete purchasable item/price pairs.
  const usable = CATALOG.filter((x) => {
    const itemId = n(x && x.item_id);
    const price = n(x && x.gems_price);
    return itemId > 0 && price > 0 && !(itemId >= 1001000000 && itemId < 1001000200);
  });

  // Pool 2 uses a different deterministic slice so reroll visibly changes the pool.
  const start = poolId === POOL_B ? MAX_ITEMS : 0;
  const selected = usable.slice(start, start + MAX_ITEMS);
  return selected.length ? selected : usable.slice(0, MAX_ITEMS);
}

function discountedPrice(basePrice, discount) {
  return Math.max(1, Math.floor((n(basePrice) * (100 - n(discount, DISCOUNT_DEFAULT))) / 100));
}

function toPoolItem(src, poolId, discount, purchases) {
  const storeId = n(src.store_id);
  const itemId = n(src.item_id);
  const base = Math.max(1, n(src.gems_price));
  const discountPrice = discountedPrice(base, discount);
  const purchasedCnt = n(purchases[String(storeId)]);

  return {
    store_id: storeId,
    mystery_shop_pool_id: poolId,
    sort_id: n(src.sort_id, storeId),
    item_id: itemId,
    award_time: n(src.award_time, 0),
    gems_price: base,
    limited_purchase_times: n(src.limited_purchase_times, 0),
    reward_cdn: '',
    share_cdn: '',
    purchased_cnt: purchasedCnt,
    discount_price: discountPrice
  };
}

function poolItems(account, state, poolId) {
  return makeCatalogue(poolId).map((x) => toPoolItem(x, poolId, state.discount, state.purchases));
}

function switchDesc(poolId) {
  return {
    pool_id: poolId,
    unlock_amount: 0,
    switch_amount: 0,
    shop_cdn: '',
    switch_cdn: '',
    cost_gems: REROLL_PRICE,
    pool_center_cdn: ''
  };
}

function info(account, shopId) {
  const state = ensureState(account);
  state.shop_id = shopId;
  return {
    account_id: n(account.uid),
    discount: n(state.discount, DISCOUNT_DEFAULT),
    cur_pool_id: n(state.pool_id, POOL_A),
    another_pool_id: n(state.pool_id) === POOL_A ? POOL_B : POOL_A,
    switch_open: true,
    discount_show: n(state.discount, DISCOUNT_DEFAULT),
    shop_id: shopId
  };
}

function changeData(transId, itemId, cnt, gemsDelta, reason, subReason) {
  return {
    trans_id: n(transId) > 0 ? n(transId) : nowSecs(),
    add_item_list: itemId > 0 && cnt > 0 ? [{
      id: itemId,
      cnt,
      expire_time: 0,
      left_use_times: -1,
      history_owned_cnt: cnt,
      left_expire_time: 0,
      item_status: 1
    }] : [],
    del_item_list: [],
    coins_delta: 0,
    gems_delta: gemsDelta,
    gop_gems_delta: 0,
    reason: reason || 0,
    sub_reason: subReason || 0,
    exchangeAward: [],
    check_bundle: false
  };
}

function addItem(account, itemId, cnt) {
  if (!account.backpack || typeof account.backpack !== 'object') account.backpack = { items: [] };
  if (!Array.isArray(account.backpack.items)) account.backpack.items = [];

  let owned = account.backpack.items.find((x) => n(x && x.id) === itemId);
  if (!owned) {
    owned = {
      id: itemId,
      cnt: 0,
      expire_time: 0,
      left_use_times: -1,
      history_owned_cnt: 0,
      left_expire_time: 0,
      item_status: 1
    };
    account.backpack.items.push(owned);
  }
  owned.cnt = Math.max(0, n(owned.cnt)) + cnt;
  owned.history_owned_cnt = Math.max(0, n(owned.history_owned_cnt)) + cnt;
}

function syncWallet(account) {
  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.gems = n(account.gems);
  account.wallet.coins = n(account.coins);
}

function ensureAccount(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return null;
  const state = ensureState(account);
  const shopId = normalShopId(req);
  state.shop_id = shopId;
  return { account, state, shopId };
}

module.exports = {
  SHOP_ID_DEFAULT,
  POOL_A,
  POOL_B,
  DISCOUNT_DEFAULT,
  REROLL_PRICE,
  n,
  ensureState,
  normalShopId,
  makeCatalogue,
  discountedPrice,
  toPoolItem,
  poolItems,
  switchDesc,
  info,
  changeData,
  addItem,
  syncWallet,
  ensureAccount
};
