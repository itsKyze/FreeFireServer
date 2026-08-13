'use strict';

/**
 * GROUP / START (GroupStartReq -> GroupStartNtf).
 * Called when the team captain clicks START in a Duo/Squad lobby team.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');
const matchmaker = require('../matchmaker');

async function handler(reqObj, ctx) {
  const group = groups.getGroupForAccount(ctx.account.uid || ctx.account.account_id);
  const groupInfo = groups.toGroupInfo(group) || groups.create(ctx.account);

  const mode = {
    map_id: (group && Array.isArray(group.map_ids) && group.map_ids[0]) || 1,
    game_mode: (group && group.game_mode) || 1,
    group_mode: (group && group.group_mode) || 1,
    match_mode: (group && group.match_mode) || 1,
    difficulty: (group && group.difficulty) || 0
  };

  // Enqueue captain / group members into matchmaking
  if (group && Array.isArray(group.members)) {
    for (const m of group.members) {
      matchmaker.enqueue(m.account, ctx.gateway, mode);
    }
  } else {
    matchmaker.enqueue(ctx.account, ctx.gateway, mode);
  }

  ctx.logger.info(`[group] START uid=${ctx.account.uid} mode=${mode.group_mode} game_mode=${mode.game_mode}`);

  return {
    group_info: groupInfo,
    avg_wait_time_sec: 15
  };
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.START,            // 9
  reqType: 'tcp.GroupStartReq',
  resType: 'tcp.GroupStartNtf',
  resCmd: EGroup.START_NTF,        // 10
  handler
};
