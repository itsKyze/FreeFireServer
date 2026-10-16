'use strict';
const V = require('./_veteran');
function handler(req, ctx) {
  const v = V.state(ctx); if (!v) return {};
  return { tasks: V.taskInfo(v), big_prizes: { big_prize_status: v.big_prize_status || [] } };
}
module.exports = { endpoint:'GetVeteranTaskInfo', reqType:'Empty', resType:'CSGetVeteranTaskInfoRes', handler };
