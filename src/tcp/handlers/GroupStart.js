'use strict';

/**
 * GROUP / START (GroupStartReq -> GroupStartNtf).
 * Called when the team captain clicks START in a Duo/Squad lobby team.
 * Enqueues all members into matchmaking and broadcasts START_NTF to the entire team
 * (including the captain — the client shows the searching-for-match spinner for everyone).
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');
const matchmaker = require('../matchmaker');

async function handler(reqObj, ctx) {
  const captainUid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(captainUid);

  // Build or fetch the current group info
  const groupInfo = group ? groups.toGroupInfo(group) : groups.create(ctx.account, {}, ctx.gateway);

  const mode = {
    map_id: (group && Array.isArray(group.map_ids) && group.map_ids[0]) || 1,
    game_mode: (group && group.game_mode) || 1,
    group_mode: (group && group.group_mode) != null ? group.group_mode : 1,
    match_mode: (group && group.match_mode) || 1,
    difficulty: (group && group.difficulty) || 0
  };

  const startNtf = {
    group_info: groupInfo,
    avg_wait_time_sec: 15
  };

  // Enqueue all group members (captain + teammates) into matchmaking
  if (group && Array.isArray(group.members)) {
    for (const m of group.members) {
      matchmaker.enqueue(m.account, ctx.gateway, mode);
    }
    // Broadcast START_NTF to ALL teammates (including captain) so every client
    // switches to the "searching for match" spinner screen.
    groups.broadcastToGroup(group, ctx.gateway, EGroup.START_NTF, 'tcp.GroupStartNtf', startNtf);
  } else {
    // Solo start — enqueue only the requesting player
    matchmaker.enqueue(ctx.account, ctx.gateway, mode);
  }

  ctx.logger.info(`[group] START uid=${captainUid} mode=${mode.group_mode} game_mode=${mode.game_mode} match_mode=${mode.match_mode} map=${mode.map_id}`);

  return startNtf;
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.START,            // 9
  reqType: 'tcp.GroupStartReq',
  resType: 'tcp.GroupStartNtf',
  resCmd: EGroup.START_NTF,        // 10
  handler
};

