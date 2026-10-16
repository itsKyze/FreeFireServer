'use strict';
const V = require('./_veteran');
function handler(req, ctx) {
  const a = V.account(ctx); const v = V.state(ctx); if (!a || !v) return {};
  const id = Number(req && req.reward_id) || 0;
  if (V.grantReward(v, a, id)) V.save(ctx);
  return {};
}
module.exports = { endpoint:'VeteranClaimReward', reqType:'CSVeteranClaimRewardReq', resType:'Empty', handler };
