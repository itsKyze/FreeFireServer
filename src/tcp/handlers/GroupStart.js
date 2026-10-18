'use strict';

/**
 * GROUP / START (GroupStartReq -> GroupStartNtf).
 * Called when the team captain clicks START in a Duo/Squad lobby team.
 * Enqueues all members into matchmaking and broadcasts START_NTF to the entire team
 * (including the captain — the client shows the searching-for-match spinner for everyone).
 */

const { EProtocol, EGroup, EGroupErr } = require('../protocol');
const groups = require('../groups');
const matchmaker = require('../matchmaker');

async function handler(reqObj, ctx) {
  const captainUid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(captainUid);

  // Owner/leader verification: only the team CAPTAIN (host_id) may launch the
  // match — members use READY. Mirrors groups.kick()'s captain gate. We still
  // return an (empty) payload so the reply goes out carrying ret=NOTGROUPCAPTAIN
  // and the client shows its "only the captain can start" toast instead of
  // hanging on a retry loop (the router treats a null return as no-reply).
  if (group && Number(group.host_id) !== captainUid) {
    ctx.logger.warn(`[group] START rejected: uid=${captainUid} is not captain of group=${group.group_id}`);
    ctx.ret = EGroupErr.NOTGROUPCAPTAIN || 37;
    return {};
  }

  // Build the reply's group info WITHOUT side effects. A solo player (no lobby
  // team) gets a TRANSIENT captain-self GroupInfo purely for the wire — the old
  // code called groups.create() here, which silently registered a phantom squad
  // group and hijacked every later START/mode into squad matchmaking.
  const groupInfo = group
    ? groups.toGroupInfo(group)
    : groups.toGroupInfo({
        group_id: 0,
        host_id: captainUid,
        region: ctx.account.region || 'DEFAULT',
        group_mode: 0, // SOLO
        game_mode: 1,
        match_mode: 1,
        map_ids: [1],
        difficulty: 0,
        members: [{ account: ctx.account, role: groups.ROLE_CAPTAIN, ready: false }]
      });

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
      m.ready = true;
      matchmaker.enqueue(m.account, ctx.gateway, mode, group.group_id);
    }
    // Broadcast START_NTF to ALL teammates (including captain) so every client
    // switches to the "searching for match" spinner screen.
    groups.broadcastToGroup(group, ctx.gateway, EGroup.START_NTF, 'tcp.GroupStartNtf', startNtf);
    groups.broadcastGroupInfo(group, ctx.gateway);

    const mmStartPayload = {
      map_ids: (Array.isArray(group.map_ids) && group.map_ids.length) ? group.map_ids : [mode.map_id],
      game_mode: mode.game_mode,
      difficulty: mode.difficulty,
      match_mode: mode.match_mode,
      avg_wait_time_sec: 15
    };
    if (ctx.gateway) {
      for (const m of group.members) {
        const mUid = Number(m.account.uid || m.account.account_id);
        if (mUid !== captainUid) {
          try {
            ctx.gateway.notify(mUid, EProtocol.MATCHMAKING, EMatchmaking.START_NTF, 'MatchmakingStartNtf', mmStartPayload);
          } catch (e) {
            ctx.logger.warn(`[group] notify MatchmakingStartNtf to uid=${mUid} failed: ${e.message}`);
          }
        }
      }
    }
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

