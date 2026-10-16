'use strict';

const { requireAccount } = require('./_shared');

function handler(_reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  ctx.logger.info(`[mystery] GetMysteryShopLuckyDraw uid=${account.uid}`);
  return { discount: 80, discount_show: 80 };
}

module.exports = {
  endpoint: 'GetMysteryShopLuckyDraw',
  reqType: 'CSGetMysteryLuckyDrawReq',
  resType: 'CSGetMysteryLuckyDrawRes',
  handler
};
