'use strict';
const V = require('./_veteran');
function handler(req, ctx) {
  const v = V.state(ctx); if (!v) return {};
  const id = Number(req && req.sort_id) || 0;
  if (id && !v.claimed_bundle.includes(id)) v.claimed_bundle.push(id);
  V.save(ctx);
  return {};
}
module.exports = { endpoint:'ClaimVeteranBundleAward', reqType:'CSClaimVeteranBundleAwardReq', resType:'Empty', handler };
