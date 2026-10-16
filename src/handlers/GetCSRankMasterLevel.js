'use strict';

const { masterLevels } = require('./_boRanking');

function handler(reqObj, ctx) {
  const levels = masterLevels();
  ctx.logger.info('[BORank] GetCSRankMasterLevel');
  return { levels };
}

module.exports = {
  endpoint: 'GetCSRankMasterLevel',
  reqType: 'CSSeasonIDReq',
  resType: 'CSGetCSRankMasterLevelRes',
  handler
};
