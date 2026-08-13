'use strict';

/**
 * GROUP / CHANGE (GroupChangeReq -> GroupInfo).
 * Called when a player switches lobby modes (e.g. Duo <-> Squad).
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
  handler
};
