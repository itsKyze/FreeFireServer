'use strict';

/**
 * GROUP / READY (GroupReadyReq -> GroupInfo).
 * Called when a member toggles ready state in a Duo/Squad lobby team.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');
const GroupStart = require('./GroupStart');

async function handler(reqObj, ctx) {
  const ready = reqObj ? reqObj.ready : false;

  const uid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(uid);
  if (group && Number(group.host_id) === uid) {
    // Client 1.70.4 sends GROUP/READY (15), rather than GROUP/START (9), when
    // the lobby's host button is pressed.  Treat that host-only action as the
    // start request and emit the normal START_NTF (10) for every teammate.
    // GroupStart keeps the ownership check and performs the queueing.
    await GroupStart.handler({}, ctx);
    return groups.toGroupInfo(group);
  }
  return groups.setReady(ctx.account, ready, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.READY,            // 15
  reqType: 'tcp.GroupReadyReq',
  resType: 'tcp.GroupInfo',
  handler
};
