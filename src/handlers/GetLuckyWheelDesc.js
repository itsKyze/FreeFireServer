'use strict';
const W = require('./_luckyWheel');
function handler(_req, ctx) {
  const a = require('./_shared').requireAccount(ctx); if (!a) return {};
  ctx.logger && ctx.logger.info(`[luckywheel] GetLuckyWheelDesc uid=${a.uid}`);
  return { wheel_desc: W.desc() };
}
module.exports = { endpoint: 'GetLuckyWheelDesc', reqType: null, resType: 'CSGetLuckyWheelDescRes', handler };
