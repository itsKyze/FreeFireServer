'use strict';
const V = require('./_veteran');
function handler(req, ctx) {
  const v = V.state(ctx); if (!v) return {};
  return {
    veteran_award: V.veteranAwards(v),
    veteran_term_ctrl: [{ term_id: 1, start_timestamp: V.START, end_timestamp: V.END }],
    veteran_config: {
      region: process.env.SERVER_REGION || 'ME', leave_days: 30, chest_leave_days: 30,
      rich_veteran_min_level: 10, rich_veteran_max_level: 100,
      senior_veteran: 1, veteran_time: 30 * 86400, veteran_switch: 1,
      cooperate_task_limit: 3, cooperate_task_amount: 3,
      task_class1_amount: 2, task_class2_amount: 2, task_class3_amount: 2
    }
  };
}
module.exports = { endpoint:'GetVeteranConfigDesc', reqType:'Empty', resType:'CSGetVeteranConfigDescRes', handler };
