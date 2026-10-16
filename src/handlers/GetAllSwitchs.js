'use strict';

// Returns the complete feature-switch table used by the 1.69.1 client.
// The same table is also embedded in LoginDescRes.switchs_res.
const loginDescData = require('./_loginDescData');

function handler(reqObj, ctx) {
  const switches = loginDescData.switchs_res && loginDescData.switchs_res.switchs;
  ctx.logger.info(`[tcp] GetAllSwitchs -> ${Array.isArray(switches) ? switches.length : 0} switches`);
  return { switchs: Array.isArray(switches) ? switches : [] };
}

module.exports = {
  endpoint: 'GetAllSwitchs',
  reqType: null,
  resType: 'CSGetAllSwitchsRes',
  handler
};
