'use strict';

const { requireAccount } = require('./_shared');

function handler(_reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  ctx.logger.info(`[mystery] GetMysteryShopInfoList uid=${account.uid}`);

  return {
    mystery_shop_info_list: [{
      account_id: Number(account.uid) || 0,
      discount: 80,
      cur_pool_id: 1,
      another_pool_id: 2,
      switch_open: true,
      discount_show: 80,
      shop_id: 1
    }]
  };
}

module.exports = {
  endpoint: 'GetMysteryShopInfoList',
  reqType: null,
  resType: 'CSGetMysteryShopInfoListRes',
  handler
};
