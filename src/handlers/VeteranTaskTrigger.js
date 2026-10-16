'use strict';
const V = require('./_veteran');
function handler(req, ctx) {
  const v = V.state(ctx); if (!v) return {};
  v.last_trigger = { event_type: Number(req && req.event_type) || 0, language: String((req && req.language) || '') };
  V.save(ctx);
  return {};
}
module.exports = { endpoint:'VeteranTaskTrigger', reqType:'CSVeteranTaskTriggerReq', resType:'Empty', handler };
