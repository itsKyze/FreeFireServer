'use strict';

const { requireAccount } = require('./_shared');

function handler(_reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  return {
    mystery_shop_prs: [
      { mystery_shop_id: 1, start_stage: 1, end_stage: 1, probability: 100 }
    ]
  };
}

module.exports = {
  endpoint: 'GetMysteryShopProbability',
  reqType: 'CSGetMysteryShopProbabilityReq',
  resType: 'CSGetMysteryShopProbabilityRes',
  handler
};
