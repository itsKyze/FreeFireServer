'use strict';

/**
 * GROUP / ACCEPT (GroupAcceptReq -> GroupInfo).
 * Called when an invited player accepts a Duo/Squad invitation.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const groupId = reqObj ? (reqObj.group_id || reqObj.partic_group_id) : 0;
  return groups.join(ctx.account, groupId, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.ACCEPT,            // 4
  reqType: 'tcp.GroupAcceptReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.GROUPINFO,         // 14
  handler
};

