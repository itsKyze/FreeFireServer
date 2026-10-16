'use strict';
function handler() { return { day: 0, activitys: [], expire_time: 0 }; }
module.exports = { endpoint:'GetFreshActivityInfo', reqType:'Empty', resType:'CSGetFreshActivityInfoRes', handler };
