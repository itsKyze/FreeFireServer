'use strict';

/**
 * MATCHMAKING / START  (MatchmakingStartReq -> MatchmakingStartNtf)
 *
 * The client sends START to begin matchmaking and RETRIES until it gets a reply.
 * We enqueue the player and immediately answer with a MatchmakingStartNtf (as
 * the START_NTF sub-command, cmd 11 — the client routes the reply by cmd, which
 * differs from the request sub-command). The actual match is delivered later by
 * the matchmaker via MatchmakingSussNtf.
 *
 * If the player is currently the captain of a group, ALL members are enqueued
 * so the whole team enters the match together (same as GroupStart behavior).
 */

const { EProtocol, EMatchmaking, EGroupErr } = require('../protocol');
const matchmaker = require('../matchmaker');
const groups = require('../groups');

function handler(reqObj, ctx) {
  const mode = {
    map_id: (Array.isArray(reqObj.map_ids) && reqObj.map_ids[0]) || 1,
    game_mode: reqObj.game_mode != null ? reqObj.game_mode : 1,
    match_mode: reqObj.match_mode != null ? reqObj.match_mode : 1,
    difficulty: reqObj.difficulty || 0
  };

  const captainUid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(captainUid);

  if (group) {
    // Owner/leader verification: only the team CAPTAIN (host_id) may launch
    // matchmaking for the whole team — a member pressing START must not drag
    // everyone into the queue (members use READY). Same gate as GroupStart.
    // Return an (empty) payload so the reply carries ret=NOTGROUPCAPTAIN and the
    // client shows its error toast instead of retrying forever.
    if (Number(group.host_id) !== captainUid) {
      ctx.logger.warn(`[tcp] MatchmakingStart rejected: uid=${captainUid} is not captain of group=${group.group_id}`);
      ctx.ret = EGroupErr.NOTGROUPCAPTAIN || 37;
      return {};
    }

    const groupMode = {
      map_id: (Array.isArray(group.map_ids) && group.map_ids[0]) || mode.map_id,
      game_mode: group.game_mode != null ? group.game_mode : mode.game_mode,
      group_mode: group.group_mode != null ? group.group_mode : 3,
      match_mode: group.match_mode != null ? group.match_mode : mode.match_mode,
      difficulty: group.difficulty != null ? group.difficulty : mode.difficulty
    };

    // Enqueue ALL members together so the whole team enters the same match
    if (Array.isArray(group.members)) {
      for (const m of group.members) {
        m.ready = true;
        matchmaker.enqueue(m.account, ctx.gateway, groupMode, group.group_id);
      }
    }

    const groupInfo = groups.toGroupInfo(group);
    const startNtf = {
      group_info: groupInfo,
      avg_wait_time_sec: 15
    };
    // Broadcast GroupStartNtf (proto 5, cmd 10) to team so client controllers switch to searching
    groups.broadcastToGroup(group, ctx.gateway, EGroup.START_NTF, 'tcp.GroupStartNtf', startNtf);
    groups.broadcastGroupInfo(group, ctx.gateway);

    const mmStartPayload = {
      map_ids: (Array.isArray(group.map_ids) && group.map_ids.length) ? group.map_ids : [groupMode.map_id],
      game_mode: groupMode.game_mode,
      difficulty: groupMode.difficulty,
      match_mode: groupMode.match_mode,
      avg_wait_time_sec: 15
    };

    // Notify all teammates on MATCHMAKING protocol as well
    if (Array.isArray(group.members) && ctx.gateway) {
      for (const m of group.members) {
        const mUid = Number(m.account.uid || m.account.account_id);
        if (mUid !== captainUid) {
          try {
            ctx.gateway.notify(mUid, EProtocol.MATCHMAKING, EMatchmaking.START_NTF, 'MatchmakingStartNtf', mmStartPayload);
          } catch (e) {
            ctx.logger.warn(`[tcp] notify MatchmakingStartNtf to uid=${mUid} failed: ${e.message}`);
          }
        }
      }
    }

    ctx.logger.info(
      `[tcp] MatchmakingStart (group) captain=${captainUid} members=${group.members ? group.members.length : 1} game_mode=${groupMode.game_mode} map=${groupMode.map_id} match_mode=${groupMode.match_mode} -> START_NTF broadcast`
    );

    return mmStartPayload;
  } else {
    // Solo — enqueue only the requesting player.
    matchmaker.enqueue(ctx.account, ctx.gateway, mode);
    ctx.logger.info(
      `[tcp] MatchmakingStart uid=${ctx.account.uid} game_mode=${mode.game_mode} map=${mode.map_id} ` +
      `match_mode=${mode.match_mode} -> START_NTF`
    );

    return {
      map_ids: (Array.isArray(reqObj.map_ids) && reqObj.map_ids.length) ? reqObj.map_ids : [mode.map_id],
      game_mode: mode.game_mode,
      difficulty: mode.difficulty,
      match_mode: mode.match_mode,
      avg_wait_time_sec: 15
    };
  }
}

module.exports = [
  {
    protocol: EProtocol.MATCHMAKING,     // 3
    subcmd: EMatchmaking.START,          // 1
    reqType: 'MatchmakingStartReq',
    resType: 'MatchmakingStartNtf',
    resCmd: EMatchmaking.START_NTF,      // reply routed as cmd 11
    handler
  },
  {
    protocol: EProtocol.MATCHMAKING,     // 3
    subcmd: EMatchmaking.GROUPSTART,     // 3
    reqType: 'MatchmakingGroupStartReq',
    resType: 'MatchmakingStartNtf',
    resCmd: EMatchmaking.START_NTF,      // reply routed as cmd 11
    handler
  }
];

