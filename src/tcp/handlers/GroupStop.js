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
    if (Number(group.host_id) !== uid) {
      ctx.logger.warn(`[group] STOP rejected: uid=${uid} is not captain of group=${group.group_id}`);
      ctx.ret = EGroupErr.NOTGROUPCAPTAIN || 37;
      return {};
    }
    for (const m of group.members) {
      m.ready = false;
      const memberUid = Number(m.account.uid || m.account.account_id);
      matchmaker.cancel(memberUid);
    }
    const updatedGroupInfo = groups.toGroupInfo(group);
    groups.broadcastToGroup(group, ctx.gateway, EGroup.STOP_NTF, 'tcp.GroupStopNtf', {
      stoper_info: stoperInfo,
      group_info: updatedGroupInfo
    });
    groups.broadcastGroupInfo(group, ctx.gateway);
    ctx.logger.info(`[group] STOP matchmaking for group=${group.group_id} by captain=${uid}`);
    return {
      stoper_info: stoperInfo,
      group_info: updatedGroupInfo
    };
  } else {
    matchmaker.cancel(uid);
    ctx.logger.info(`[group] STOP matchmaking solo uid=${uid}`);
    return {
      stoper_info: stoperInfo,
      group_info: groupInfo
    };
  }
}

module.exports = {
  protocol: EProtocol.GROUP,          // 5
  subcmd: EGroup.STOP,                // 11
  reqType: 'tcp.GroupStopReq',
  resType: 'tcp.GroupStopNtf',
  resCmd: EGroup.STOP_NTF,            // 12
  handler
};
