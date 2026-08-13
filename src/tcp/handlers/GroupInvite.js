'use strict';

/**
 * GROUP / INVITE (GroupInviteReq -> GroupInfo).
 * Called when a player invites a friend into their Duo/Squad lobby team.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const inviteeId = reqObj ? reqObj.invitee_id : 0;
  return groups.invite(ctx.account, inviteeId, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.INVITE,            // 2
  reqType: 'tcp.GroupInviteReq',
  resType: 'tcp.GroupInfo',
  handler
};
