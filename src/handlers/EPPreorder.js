/**
 * [1.94.1] EPPreorder (Empty -> CSEPPreorderRes) 0x96
 * EPPreorder  (Empty -> CSEPPreorderRes)
 *
 * Marks next season pre-order (EP 48).
 */

'use strict';

const { requireAccount } = require('./_shared');

function handleEPPreorder(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (account) {
    account.epid_preorder = 48;
    ctx.savePlayer();
    ctx.logger.info(`[ep] EPPreorder uid=${account.uid} -> epid_preorder=48`);
  }
  return {};
}

module.exports = {
  endpoint: 'EPPreorder',
  reqType: 'Empty',
  resType: 'CSEPPreorderRes',
  handler: handleEPPreorder
};
