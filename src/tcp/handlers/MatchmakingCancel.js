'use strict';

/**
 * MATCHMAKING / CANCEL  (-> MatchmakingStopNtf)
 *
 * The client sends CANCEL when the player leaves the queue. We remove them from
 * the matchmaker and confirm with a STOP_NTF (cmd 14; its content is unused by
 * the client). No request body is decoded.
 */

const { EProtocol, EMatchmaking, EGroup } = require('../protocol');
const matchmaker = require('../matchmaker');
const groups = require('../groups');

function handler(reqObj, ctx) {
  const uid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(uid);

  if (group && Array.isArray(group.members)) {
    if (Number(group.host_id) !== uid) {
      matchmaker.cancel(uid);
      const member = group.members.find((m) => Number(m.account.uid || m.account.account_id) === uid);
      if (member) member.ready = false;
      groups.broadcastGroupInfo(group, ctx.gateway);
      return {};
    }

    for (const m of group.members) {
      m.ready = false;
      const mUid = Number(m.account.uid || m.account.account_id);
      matchmaker.cancel(mUid);
      if (mUid !== uid && ctx.gateway) {
        try {
          ctx.gateway.notify(mUid, EProtocol.MATCHMAKING, EMatchmaking.STOP_NTF, null, {});
        } catch (_) {}
      }
    }
    const updatedGroupInfo = groups.toGroupInfo(group);
    const stoperInfo = groups.buildGroupMemberInfo(ctx.account, groups.ROLE_CAPTAIN, false);
    groups.broadcastToGroup(group, ctx.gateway, EGroup.STOP_NTF, 'tcp.GroupStopNtf', {
      stoper_info: stoperInfo,
      group_info: updatedGroupInfo
    });
    groups.broadcastGroupInfo(group, ctx.gateway);
    ctx.logger.info(`[tcp] MatchmakingCancel (group) captain=${uid} group=${group.group_id}`);
    return {};
  }

  matchmaker.cancel(uid);
  ctx.logger.info(`[tcp] MatchmakingCancel uid=${uid} -> STOP_NTF`);
  return {}; // STOP_NTF: client only reads `ret`, content is ignored
}

module.exports = [
  {
    protocol: EProtocol.MATCHMAKING,     // 3
    subcmd: EMatchmaking.CANCEL,         // 2
    reqType: null,
    resType: null,                       // empty content
    resCmd: EMatchmaking.STOP_NTF,       // reply routed as cmd 14
    handler
  },
  {
    protocol: EProtocol.MATCHMAKING,     // 3
    subcmd: EMatchmaking.GROUPCANCEL,    // 4
    reqType: null,
    resType: null,
    resCmd: EMatchmaking.STOP_NTF,       // reply routed as cmd 14
    handler
  }
];
