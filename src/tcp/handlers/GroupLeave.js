'use strict';

/**
 * GROUP / LEAVE (GroupLeaveReq -> GroupInfo).
 * Called when a player leaves a Duo/Squad lobby team.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  return groups.leave(ctx.account, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.LEAVE,             // 7
  reqType: 'tcp.GroupLeaveReq',
  resType: 'tcp.GroupInfo',
  handler
};
