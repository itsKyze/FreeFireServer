'use strict';

/**
 * GROUP / JOIN (GroupJoinReq -> GroupInfo).
 * Called when a player joins a team via friend list ("Join Team"), guild list, or direct group ID.
 */

const { EProtocol, EGroup, EGroupErr } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const targetId = (reqObj && (reqObj.partic_group_id || reqObj.participant_id || reqObj.group_id)) || 0;

  const result = groups.join(ctx.account, targetId, ctx.gateway);
  if (!result || result.error || !result.info) {
    ctx.ret = (result && result.error) || EGroupErr.JOINNONEXISTENTGROUP || 42;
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
  subcmd: EGroup.JOIN,              // 33
  reqType: 'tcp.GroupJoinReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.JOIN,              // 33
  handler
};
