'use strict';
const V = require('./_veteran');
function handler(req, ctx) {
  const v = V.state(ctx); if (!v) return {};
  V.save(ctx);
  return {
    is_veteran: true,
    rewards: V.rewardList(v),
    is_claim_return_prize: !!v.is_claim_return_prize,
    claim_bundle: v.claimed_bundle,
    random_task: v.random_task,
    activeness: Number(v.activeness) || 0,
    repeated_task_count: Number(v.repeated_task_count) || 0,
    is_return_login: !!v.is_return_login,
    confirm_bundle: v.confirm_bundle
  };
}
module.exports = { endpoint:'GetVeteranRewardList', reqType:'Empty', resType:'CSGetVeteranRewardListRes', handler };
