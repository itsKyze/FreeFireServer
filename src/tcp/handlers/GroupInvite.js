'use strict';

/**
 * GROUP / INVITE (GroupInviteReq -> GroupInfo).
 * Called when a player invites a friend into their Duo/Squad lobby team.
 * If the inviter is in Solo mode, automatically creates a group and switches
 * the inviter's UI to Team lobby.
 *
 * The reply is sent as cmd=CREATE (1) so the client lobby controller switches
 * the inviter from the Solo lobby to the Squad/Team lobby and shows the captain
 * crown + START button. A follow-up GROUPINFO (14) notify is broadcast so the
 * UI refreshes the member list.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  // Solo mode must NOT block invites: groups.invite() below auto-creates a Squad
  // group with the inviter as Captain when they have no group (the documented
  // design — see the header comment). A previous gate here called an undefined
  // `db` import and threw a ReferenceError on EVERY invite, silently killing all
  // team invitations and the world recruitment broadcast.
  const inviteeId = reqObj ? reqObj.invitee_id : 0;
  const groupInfo = groups.invite(ctx.account, inviteeId, ctx.gateway, reqObj);

  // After invite, re-broadcast GROUPINFO so any already-open team lobby UI
  // on the captain's client gets refreshed with the latest member list.
  const captainUid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(captainUid);
  if (group && ctx.gateway) {
    // Small delay so the CREATE reply arrives before the GROUPINFO notify,
    // letting the client construct the team panel before populating it.
    setTimeout(() => {
      groups.broadcastGroupInfo(group, ctx.gateway);
    }, 150);
  }

  return groupInfo;
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.INVITE,            // 2
  reqType: 'tcp.GroupInviteReq',
  resType: 'tcp.GroupInfo',
  // Reply as CREATE (1) so the inviter's client lobby immediately transitions
  // from Solo to Squad-Team mode and shows the captain crown + START button.
  resCmd: EGroup.CREATE,            // 1
  handler
};

