'use strict';

const path = require('path');
const { requireAccount, nowSecs } = require('./_shared');
const SHOP = require(path.join(__dirname, '..', '..', 'config', 'shop.json'));
const CATALOG = Array.isArray(SHOP.items) ? SHOP.items : [];
const WHEEL_ID = 1;
const FREE_REFRESHES = 1;
const REFRESH_GEMS = 100;

function n(v, d = 0) { const x = Number(v); return Number.isSafeInteger(x) && x >= 0 ? x : d; }
function getGems(a) {
  const direct = Number(a.gems);
  if (Number.isFinite(direct)) return Math.max(0, direct);
  return Math.max(0, Number(a.wallet && a.wallet.gems) || 0);
}
function syncWallet(a) {
  a.wallet = a.wallet && typeof a.wallet === 'object' ? a.wallet : {};
  a.wallet.gems = n(a.gems);
  a.wallet.coins = n(a.coins);
}
function state(a) {
  if (!a.lucky_wheel || typeof a.lucky_wheel !== 'object') a.lucky_wheel = {};
  const s = a.lucky_wheel;
  if (n(s.wheel_id) !== WHEEL_ID) s.wheel_id = WHEEL_ID;
  if (!Number.isSafeInteger(Number(s.remain_free_refresh_times))) s.remain_free_refresh_times = FREE_REFRESHES;
  if (!Array.isArray(s.current_shop_item_id_list) || !s.current_shop_item_id_list.length) {
    s.current_shop_item_id_list = makeItems().map(x => x.shop_item_id);
  }
  if (!Array.isArray(s.discount_info_list)) s.discount_info_list = [
    { discount_id: 1, is_used: false, is_active: true },
    { discount_id: 2, is_used: false, is_active: false },
    { discount_id: 3, is_used: false, is_active: false },
    { discount_id: 4, is_used: false, is_active: false }
  ];
  if (!Array.isArray(s.shop_item_info_list)) s.shop_item_info_list = s.current_shop_item_id_list.map(id => ({ shop_item_id: id, is_purchased: false }));
  if (!Number.isSafeInteger(Number(s.last_refresh_at))) s.last_refresh_at = nowSecs();
  return s;
}
function makeItems() {
  // Use the server's existing catalogue; never invent or rewrite item IDs.
  const usable = CATALOG.filter(x => n(x && x.item_id) > 0 && n(x && x.gems_price) > 0 && !(n(x.item_id) >= 1001000000 && n(x.item_id) < 1001000200));
  return usable.slice(0, 8).map((x, i) => ({
    shop_item_id: n(x.store_id, i + 1),
    item_type: 1,
    item_id: n(x.item_id),
    item_num: 1,
    item_duration: 0,
    item_original_price: n(x.gems_price),
    repeated_item_type: 1,
    repeated_item_id: n(x.item_id),
    repeated_item_num: 1,
    is_hot: i === 0,
    is_big_prize: i === 0
  }));
}
function itemDesc(id) { return makeItems().find(x => x.shop_item_id === n(id)) || null; }
function addItem(a, id, cnt) {
  a.backpack = a.backpack && typeof a.backpack === 'object' ? a.backpack : { items: [] };
  if (!Array.isArray(a.backpack.items)) a.backpack.items = [];
  let it = a.backpack.items.find(x => n(x && x.id) === id);
  if (!it) { it = { id, cnt: 0, expire_time: 0, left_use_times: -1, history_owned_cnt: 0, left_expire_time: 0, item_status: 1 }; a.backpack.items.push(it); }
  it.cnt = n(it.cnt) + cnt;
  it.history_owned_cnt = n(it.history_owned_cnt) + cnt;
}
function requireWheel(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return null;
  const wheelId = n(req && req.wheel_id, WHEEL_ID) || WHEEL_ID;
  if (wheelId !== WHEEL_ID) return { account, invalid: true, wheelId };
  return { account, s: state(account), wheelId };
}
function desc() {
  const now = nowSecs();
  return { wheel_id: WHEEL_ID, start_time_stamp: now - 86400, end_time_stamp: now + 86400 * 365, total_free_refresh_times: FREE_REFRESHES, refresh_currency_amount: REFRESH_GEMS, is_show_weight: false,
    discount_desc_list: [
      { discount_id: 1, award_type: 3, award_value: 20, weight: 40, award_level: 1, need_share: false },
      { discount_id: 2, award_type: 3, award_value: 50, weight: 35, award_level: 2, need_share: false },
      { discount_id: 3, award_type: 3, award_value: 80, weight: 20, award_level: 3, need_share: false },
      { discount_id: 4, award_type: 3, award_value: 100, weight: 5, award_level: 4, need_share: false }
    ], shop_item_desc_list: makeItems() };
}
function info(s) {
  return { wheel_id: WHEEL_ID, remain_free_refresh_times: n(s.remain_free_refresh_times), discount_info_list: s.discount_info_list,
    current_shop_item_id_list: s.current_shop_item_id_list, shop_item_info_list: s.shop_item_info_list };
}
function save(ctx) { if (ctx && typeof ctx.savePlayer === 'function') ctx.savePlayer(); }
module.exports = { WHEEL_ID, FREE_REFRESHES, REFRESH_GEMS, n, getGems, syncWallet, state, makeItems, itemDesc, addItem, requireWheel, desc, info, save };
