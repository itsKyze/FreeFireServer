/**
 * [1.94.1] GetPlayerPayLevelInfo (CSGetPlayerPayLevelInfoReq -> CSGetPlayerPayLevelInfoRes) 0x187
 * GetPlayerPayLevelInfo  (CSGetPlayerPayLevelInfoReq -> CSGetPlayerPayLevelInfoRes)
 *
 * Returns player pay / VIP level info.
 */

'use strict';

function handleGetPlayerPayLevelInfo(reqObj, ctx) {
  return {
    infos: []
  };
}

module.exports = {
  endpoint: 'GetPlayerPayLevelInfo',
  reqType: 'CSGetPlayerPayLevelInfoReq',
  resType: 'CSGetPlayerPayLevelInfoRes',
  handler: handleGetPlayerPayLevelInfo
};
