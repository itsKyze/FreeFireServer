'use strict';

/**
 * GROUP / CREATE (GroupCreateReq -> GroupInfo).
 * Called when a player selects Duo or Squad in the lobby to form a team.
 * Responds with GroupInfo (cmd = 1 CREATE) marking the player as Captain.
 * A follow-up GROUPINFO (14) notify is sent after a short delay so the lobby
 * team panel fully populates and the captain sees the crown + START button.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  ctx.logger.info(`[GroupCreate] reqObj = ${JSON.stringify(reqObj)}`);
  const info = groups.create(ctx.account, reqObj, ctx.gateway);

  const captainUid = Number(ctx.account.uid || ctx.account.account_id);

  // DEEP DEBUG: log the exact GroupInfo payload being sent as CREATE reply
  // so we can verify host_id == captainUid and role=3 (CAPTAIN) on the wire.
  ctx.logger.info(
    `[GroupCreate][DEBUG] CREATE reply -> host_id=${info ? info.host_id : 'null'} ` +
    `captainUid=${captainUid} group_id=${info ? info.group_id : 'null'} ` +
    `members=${info && info.members ? JSON.stringify(info.members.map(m => ({id: m.account_id, role: m.role, ready: m.ready}))) : '[]'}`
  );

  // Send GROUPINFO(14) push after a 200ms delay so the CREATE(1) reply reaches
  // the client first and the team scene is fully rendered before the push
  // repopulates the member list. An immediate push races the scene transition.
  const group = groups.getGroupForAccount(captainUid);
  if (group && ctx.gateway) {
    setTimeout(() => {
      ctx.logger.info(`[GroupCreate][DEBUG] Sending delayed GROUPINFO(14) push for gid=${group.group_id} host_id=${group.host_id}`);
      groups.broadcastGroupInfo(group, ctx.gateway);
    }, 200);
  }

  return info;
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.CREATE,            // 1
  reqType: 'tcp.GroupCreateReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.CREATE,            // 1
  handler
};
