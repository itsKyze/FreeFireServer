/**
 * GetAllSwitchs (null -> CSGetAllSwitchsRes)
 *
 * Returns all active feature switches to the client.
 */

'use strict';

const loginDesc = require('./_loginDescData');

function handleGetAllSwitchs(reqObj, ctx) {
  const switches = (loginDesc.switchs_res && loginDesc.switchs_res.switchs) || [];
  return { switchs: switches };
}

module.exports = {
  endpoint: 'GetAllSwitchs',
  reqType: null,
  resType: 'CSGetAllSwitchsRes',
  handler: handleGetAllSwitchs
};
