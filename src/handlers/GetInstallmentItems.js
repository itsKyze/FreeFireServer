'use strict';

const { requireAccount } = require('./_shared');

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const items = account.installment_items && Array.isArray(account.installment_items.items)
    ? account.installment_items.items
    : [];
  return { items };
}

module.exports = {
  endpoint: 'GetInstallmentItems',
  reqType: null,
  resType: 'CSGetInstallmentItemsRes',
  handler
};
