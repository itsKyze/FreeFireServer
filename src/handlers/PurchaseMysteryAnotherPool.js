'use strict';

const { requireAccount, nowSecs } = require('./_shared');

function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  return {
    price: Number(req && req.price) || 99,
    shop_id: Number(req && req.shop_id) || 1
  };
}

module.exports = {
  endpoint: 'PurchaseMysteryAnotherPool',
  reqType: 'CSPurchaseMysteryAnotherPoolReq',
  resType: 'CSPurchaseMysteryAnotherPoolReq',
  handler
};
