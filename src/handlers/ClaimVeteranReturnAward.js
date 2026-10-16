'use strict';
const V = require('./_veteran');
function handler(req, ctx) {
  const a = V.account(ctx); const v = V.state(ctx); if (!a || !v) return { awards: V.awardData() };
  if (v.is_claim_return_prize) return { awards: V.awardData() };
  const award = V.grantReward(v, a, 1);
  v.is_claim_return_prize = true;
  V.save(ctx);
  return { awards: award ? { items: [{ id: award.award_id, cnt: award.award_num }], coins:0, gems:0, exps:0, activeness:0, accelerators:0 } : V.awardData() };
}
module.exports = { endpoint:'ClaimVeteranReturnAward', reqType:'Empty', resType:'CSClaimVeteranReturnAwardRes', handler };
