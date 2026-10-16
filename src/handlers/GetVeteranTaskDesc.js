'use strict';
const V = require('./_veteran');
function handler(req, ctx) {
  const v = V.state(ctx); if (!v) return {};
  return { task_descs: [], veteran_expire_time: Number(v.expire_time) || V.END, big_prizes: [] };
}
module.exports = { endpoint:'GetVeteranTaskDesc', reqType:'Empty', resType:'CSGetVeteranTaskDescRes', handler };
