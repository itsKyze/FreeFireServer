/**
 * ClaimFreshActivityRewards
 *
 * There are no separate activity rewards in our 7-day fresh program.
 * Return Empty cleanly instead of inventing ActivityInfo records.
 */
'use strict';

function handler() {
  return {};
}

module.exports = {
  endpoint: 'ClaimFreshActivityRewards',
  reqType: 'CSClaimFreshActivityRewardsReq',
  resType: 'Empty',
  handler
};
