'use strict';

/**
 * GROUP / ACCEPTJOIN (GroupAcceptJoinReq -> GroupInfo).
 * Subcmd = 38.
 * Called when a join request or recruitment application is accepted into the group.
 */

const { EProtocol, EGroup, EGroupErr } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const groupId = reqObj && reqObj.group_id;
  const joinerId = reqObj && reqObj.joiner_account_id;
  const target = groupId || joinerId || 0;

  const result = groups.join(ctx.account, target, ctx.gateway);
  if (!result || result.error || !result.info) {
    ctx.ret = (result && result.error) || EGroupErr.NOGROUP || 2;
    return {};
  }

  const group = result.group;
  if (group && ctx.gateway) {
    setTimeout(() => {
      groups.broadcastGroupInfo(group, ctx.gateway);
    }, 150);
  }

  return result.info;
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.ACCEPTJOIN,        // 38
  reqType: 'tcp.GroupAcceptJoinReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.ACCEPTJOIN,        // 38
  handler
};
