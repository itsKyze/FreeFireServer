'use strict';

/**
 * GROUP / GROUPINFO (GroupInfoReq -> GroupInfo).
 * Subcmd = 14.
 * Responds with full GroupInfo for the requesting player's active team.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const uid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(uid);
  if (group) {
    return groups.toGroupInfo(group);
  }
  // If not in a group return an empty response — do NOT auto-create a solo group
  // because that would silently put the player in a group and cause invite / start bugs.
  return {};
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.GROUPINFO,         // 14
  reqType: 'tcp.GroupInfoReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.GROUPINFO,         // 14
  handler
};
