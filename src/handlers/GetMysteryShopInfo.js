'use strict';

const { requireAccount } = require('./_shared');

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const shopId = Number(reqObj && reqObj.shop_id) || 1;
  ctx.logger.info(`[mystery] GetMysteryShopInfo uid=${account.uid} shop=${shopId}`);
  return {
    account_id: Number(account.uid) || 0,
    discount: 80,
    cur_pool_id: 1,
    another_pool_id: 2,
    switch_open: true,
    discount_show: 80,
    shop_id: shopId
  };
}

module.exports = {
  endpoint: 'GetMysteryShopInfo',
  reqType: 'CSGetMysteryShopInfoReq',
  resType: 'CSGetMysteryShopInfoRes',
  handler
};
