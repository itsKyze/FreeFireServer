'use strict';
const W = require('./_luckyWheel');
function handler(req, ctx) {
  const x = W.requireWheel(req, ctx); if (!x) return {};
  if (x.invalid) return { remain_free_refresh_times: 0, current_shop_item_id_list: [] };
  const s = x.s;
  if (W.n(s.remain_free_refresh_times) > 0) s.remain_free_refresh_times -= 1;
  else {
    const gems = W.getGems(x.account);
    if (gems < W.REFRESH_GEMS) return { remain_free_refresh_times: W.n(s.remain_free_refresh_times), current_shop_item_id_list: s.current_shop_item_id_list };
    x.account.gems = gems - W.REFRESH_GEMS; W.syncWallet(x.account);
  }
  const all = W.makeItems();
  const shuffled = all.slice().sort(() => Math.random() - 0.5);
  s.current_shop_item_id_list = shuffled.slice(0, 8).map(v => v.shop_item_id);
  s.shop_item_info_list = s.current_shop_item_id_list.map(id => ({ shop_item_id: id, is_purchased: false }));
  s.discount_info_list = s.discount_info_list.map(v => ({ ...v, is_active: false }));
  s.last_refresh_at = W.n(Math.floor(Date.now() / 1000));
  W.save(ctx);
  ctx.logger && ctx.logger.info(`[luckywheel] RefreshLuckyWheelShop uid=${x.account.uid} remain_free=${s.remain_free_refresh_times}`);
  return { remain_free_refresh_times: W.n(s.remain_free_refresh_times), current_shop_item_id_list: s.current_shop_item_id_list };
}
module.exports = { endpoint: 'RefreshLuckyWheelShop', reqType: 'CSLuckyWheelRefreshShopReq', resType: 'CSLuckyWheelRefreshShopRes', handler };
