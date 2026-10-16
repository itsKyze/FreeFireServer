'use strict';
const V = require('./_veteran');
function handler(req, ctx) {
  const v = V.state(ctx); if (!v) return { awards: V.awardData() };
  return { awards: V.awardData() };
}
module.exports = { endpoint:'GetVeteranTaskRewards', reqType:'CSGetVeteranTaskRewardsReq', resType:'CSGetVeteranTaskRewardsRes', handler };
