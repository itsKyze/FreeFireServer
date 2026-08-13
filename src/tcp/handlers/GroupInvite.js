'use strict';

/**
 * GROUP / INVITE (GroupInviteReq -> GroupInfo).
 * Called when a player invites a friend into their Duo/Squad lobby team.
 * If the inviter is in Solo mode, automatically creates a group and switches
 * the inviter's UI to Team lobby.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const inviteeId = reqObj ? reqObj.invitee_id : 0;
  return groups.invite(ctx.account, inviteeId, ctx.gateway, reqObj);
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.INVITE,            // 2
  reqType: 'tcp.GroupInviteReq',
  resType: 'tcp.GroupInfo',
  handler
};
