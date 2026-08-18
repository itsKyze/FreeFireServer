'use strict';

/**
 * GROUP / READY (GroupReadyReq -> GroupInfo).
 * Called when a member toggles ready state in a Duo/Squad lobby team.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');
const GroupStart = require('./GroupStart');

async function handler(reqObj, ctx) {
  const uid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(uid);

  // If the Captain pressed the lobby yellow button (which rendered as READY / subcmd=15),
  // launch matchmaking directly so the match starts without hanging.
  if (group && Number(group.host_id) === uid) {
    ctx.logger.info(`[group] Captain uid=${uid} triggered READY (subcmd=15) -> launching matchmaking via GroupStart`);
    return GroupStart.handler(reqObj, ctx);
  }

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
