'use strict';

/**
 * GROUP / READY (GroupReadyReq -> GroupInfo).
 * Called when a member toggles ready state in a Duo/Squad lobby team.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const ready = reqObj ? reqObj.ready : false;
  return groups.setReady(ctx.account, ready, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.READY,            // 15
  reqType: 'tcp.GroupReadyReq',
  resType: 'tcp.GroupInfo',
  handler
};
