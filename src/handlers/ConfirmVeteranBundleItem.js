'use strict';
const V = require('./_veteran');
function handler(req, ctx) {
  const v = V.state(ctx); if (!v) return {};
  const ids = Array.isArray(req && req.optional_order_id) ? req.optional_order_id.map(Number).filter(Number.isFinite) : [];
  v.confirm_bundle = Array.from(new Set([...(v.confirm_bundle || []), ...ids]));
  V.save(ctx);
  return {};
}
module.exports = { endpoint:'ConfirmVeteranBundleItem', reqType:'CSConfirmVeteranBundleItemReq', resType:'Empty', handler };
