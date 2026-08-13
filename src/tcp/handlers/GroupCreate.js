'use strict';

/**
 * GROUP / CREATE (GroupCreateReq -> GroupInfo).
 * Called when a player selects Duo or Squad in the lobby to form a team.
 * Responds with GroupInfo (cmd = 1 CREATE) marking the player as Captain.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  return groups.create(ctx.account, reqObj, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.CREATE,            // 1
  reqType: 'tcp.GroupCreateReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.CREATE,            // 1
  handler
};
