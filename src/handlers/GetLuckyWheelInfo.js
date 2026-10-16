'use strict';
const W = require('./_luckyWheel');
function handler(req, ctx) {
  const x = W.requireWheel(req, ctx); if (!x) return {};
  if (x.invalid) return { wheel_info: { wheel_id: x.wheelId, remain_free_refresh_times: 0, discount_info_list: [], current_shop_item_id_list: [], shop_item_info_list: [] } };
  W.save(ctx);
  ctx.logger && ctx.logger.info(`[luckywheel] GetLuckyWheelInfo uid=${x.account.uid} items=${x.s.current_shop_item_id_list.length}`);
  return { wheel_info: W.info(x.s) };
}
module.exports = { endpoint: 'GetLuckyWheelInfo', reqType: 'CSGetLuckyWheelInfoReq', resType: 'CSGetLuckyWheelInfoRes', handler };
