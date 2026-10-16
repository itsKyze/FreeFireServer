'use strict';
const W = require('./_luckyWheel');
function handler(req, ctx) {
  const x = W.requireWheel(req, ctx); if (!x) return {};
  if (x.invalid) return { discount_info_list: [] };
  const s = x.s;
  const available = s.discount_info_list.filter(v => !v.is_used);
  if (!available.length) return { discount_info_list: s.discount_info_list };
  const chosen = available[Math.floor(Math.random() * available.length)];
  for (const v of s.discount_info_list) { v.is_active = v.discount_id === chosen.discount_id; if (v.is_active) v.is_used = true; }
  W.save(ctx);
  ctx.logger && ctx.logger.info(`[luckywheel] SpinLuckyWheel uid=${x.account.uid} discount=${chosen.discount_id}`);
  return { discount_info_list: s.discount_info_list };
}
module.exports = { endpoint: 'SpinLuckyWheel', reqType: 'CSSpinLuckyWheelReq', resType: 'CSSpinLuckyWheelRes', handler };
