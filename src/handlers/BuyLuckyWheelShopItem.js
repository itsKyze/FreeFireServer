'use strict';
const W = require('./_luckyWheel');
function handler(req, ctx) {
  const x = W.requireWheel(req, ctx); if (!x) return {};
  if (x.invalid) return { wheel_info: { wheel_id: x.wheelId, remain_free_refresh_times: 0, discount_info_list: [], current_shop_item_id_list: [], shop_item_info_list: [] }, exchanged_awards: [] };
  const s = x.s; const shopItemId = W.n(req && req.shop_item_id); const item = W.itemDesc(shopItemId);
  const info = s.shop_item_info_list.find(v => W.n(v.shop_item_id) === shopItemId);
  if (!item || !info || info.is_purchased) return { wheel_info: W.info(s), exchanged_awards: [] };
  const discount = s.discount_info_list.find(v => v.is_active && v.is_used);
  const percent = discount ? Math.max(0, Math.min(100, W.n(W.desc().discount_desc_list.find(d => d.discount_id === discount.discount_id)?.award_value))) : 0;
  const price = Math.max(0, Math.floor(item.item_original_price * (100 - percent) / 100));
  const gems = W.getGems(x.account);
  if (gems < price) return { wheel_info: W.info(s), exchanged_awards: [] };
  x.account.gems = gems - price; W.syncWallet(x.account);
  W.addItem(x.account, item.item_id, item.item_num);
  info.is_purchased = true;
  W.save(ctx);
  ctx.logger && ctx.logger.info(`[luckywheel] BuyLuckyWheelShopItem uid=${x.account.uid} item=${item.item_id} price=${price} gems=${x.account.gems}`);
  return { wheel_info: W.info(s), exchanged_awards: [{ origin_award_type: 3, origin_award_id: 0, origin_award_num: price, dest_award_type: 1, dest_award_id: item.item_id, dest_award_num: item.item_num, origin_award_time: 0 }] };
}
module.exports = { endpoint: 'BuyLuckyWheelShopItem', reqType: 'CSBuyLuckyWheelShopItemReq', resType: 'CSBuyLuckyWheelShopItemRes', handler };
