'use strict';
const H = require('./_hurricaneB');

function handler(reqObj, ctx) {
  H.requireHurricaneAccount(ctx);
  return { setting: H.settings() };
}

module.exports = { endpoint: 'GetHurricaneBTeamSetting', reqType: 'Empty', resType: 'CSGetHurricaneBTeamSettingRes', handler };
