'use strict';

/**
 * GROUP / CHANGE (GroupChangeReq -> GroupInfo).
 * Called when the team captain switches lobby modes (e.g. Duo <-> Squad, or changing game modes/maps).
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  return groups.change(ctx.account, reqObj, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.CHANGE,            // 17
  reqType: 'tcp.GroupChangeReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.CHANGE,            // 17
  handler
};
