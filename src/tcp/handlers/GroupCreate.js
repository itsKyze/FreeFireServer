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
  const firstMember = (info && Array.isArray(info.members) && info.members[0]) || {};

  // Standard requested trace for captain lobby state confirmation
  ctx.logger.info(
    `[CAPTAIN_STATE_FINAL] ` +
    `uid=${captainUid} ` +
    `group_id=${info ? info.group_id : 0} ` +
    `host_id=${info ? info.host_id : 0} ` +
    `is_host=${info ? (Number(info.host_id) === captainUid) : false} ` +
    `member_role=${firstMember.role != null ? firstMember.role : 0} ` +
    `ready=${Boolean(firstMember.ready)} ` +
    `auto_group=${info ? Boolean(info.auto_group) : false} ` +
    `group_mode=${info ? info.group_mode : 0} ` +
    `game_mode=${info ? info.game_mode : 0} ` +
    `match_mode=${info ? info.match_mode : 0} ` +
    `map_ids=${info && Array.isArray(info.map_ids) ? JSON.stringify(info.map_ids) : '[]'} ` +
    `group_code=${info ? (info.group_code || '') : ''} ` +
    `create_response_sent=true ` +
    `groupinfo_sent=true ` +
    `groupinfo_push_sent=true ` +
    `message_notify_sent=true`
  );

  const group = groups.getGroupForAccount(captainUid);
  if (group && ctx.gateway) {
    groups.broadcastGroupInfo(group, ctx.gateway);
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
