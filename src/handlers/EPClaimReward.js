/**
 * EPClaimReward  (CSEPClaimRewardReq -> CSEPClaimRewardRes)
 * Called when a player claims Fire Pass / Elite Pass rewards.
 */

'use strict';

const { requireAccount } = require('./_shared');

function handleEPClaimReward(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  ctx.logger.info(`[EP] EPClaimReward uid=${account ? account.uid : 'unknown'}`);
  return {};
}

module.exports = {
  endpoint: 'EPClaimReward',
  reqType: 'CSEPClaimRewardReq',
  resType: 'CSEPClaimRewardRes',
  handler: handleEPClaimReward
};
