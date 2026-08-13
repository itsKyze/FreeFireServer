'use strict';

/**
 * GROUP / CHANGEPUBPVT (ChangePubPvtReq -> ChangePubPvtNtf).
 * Called when the team captain toggles the public/private status of the lobby team.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const isPublic = reqObj ? !!reqObj.is_public : true;
  groups.changePubPvt(ctx.account, isPublic, ctx.gateway);

  return {
    is_public: isPublic
  };
}

module.exports = {
  protocol: EProtocol.GROUP,                // 5
  subcmd: EGroup.CHANGEPUBPVT,              // 36
  reqType: 'ChangePubPvtReq',
  resType: 'ChangePubPvtNtf',
  resCmd: EGroup.CHANGEPUBPVT_NTF,          // 37
  handler
};
