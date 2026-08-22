'use strict';

/**
 * GROUP / STOP (GroupStopReq -> GroupStopNtf).
 * Called when the team captain cancels matchmaking for the entire group.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');
const matchmaker = require('../matchmaker');

async function handler(reqObj, ctx) {
  const uid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(uid);
  const groupInfo = groups.toGroupInfo(group);
  const stoperInfo = groups.buildGroupMemberInfo(ctx.account, groups.ROLE_CAPTAIN, false);

  if (group && Array.isArray(group.members)) {
    for (const m of group.members) {
      const memberUid = Number(m.account.uid || m.account.account_id);
      matchmaker.cancel(memberUid);
    }
    groups.broadcastToGroup(group, ctx.gateway, EGroup.STOP_NTF, 'tcp.GroupStopNtf', {
      stoper_info: stoperInfo,
      group_info: groupInfo
    });
  } else {
    matchmaker.cancel(uid);
  }

  ctx.logger.info(`[group] STOP matchmaking by uid=${uid}`);

  return {
    stoper_info: stoperInfo,
    group_info: groupInfo
  };
}

module.exports = {
  protocol: EProtocol.GROUP,          // 5
  subcmd: EGroup.STOP,                // 11
  reqType: 'tcp.GroupStopReq',
  resType: 'tcp.GroupStopNtf',
  resCmd: EGroup.STOP_NTF,            // 12
  handler
};
