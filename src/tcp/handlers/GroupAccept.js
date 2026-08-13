'use strict';

/**
 * GROUP / ACCEPT (GroupRefuseReq -> GroupInfo).
 * Called when an invited player accepts a Duo/Squad invitation.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const groupId = reqObj ? reqObj.group_id : 0;
  return groups.join(ctx.account, groupId, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.ACCEPT,            // 4
  reqType: 'tcp.GroupRefuseReq',
  resType: 'tcp.GroupInfo',
  handler
};
