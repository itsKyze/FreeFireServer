'use strict';

/**
 * GROUP / ACCEPT (GroupAcceptReq -> GroupInfo).
 * Called when an invited player accepts a Duo/Squad invitation.
 *
 * Follows the same pattern as RoomJoin: the ACCEPT(4) RPC reply is a client
 * no-op. Instead we broadcast JOIN_NTF(6) with GroupInfo to ALL members
 * INCLUDING the accepter. The client's JOIN_NTF handler is what triggers the
 * UI transition from the solo lobby into the team screen. GROUPINFO(14) alone
 * only refreshes an already-visible roster.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const groupId = reqObj ? (reqObj.group_id || reqObj.partic_group_id) : 0;
  const info = groups.join(ctx.account, groupId, ctx.gateway);
  if (!info) return null;

  // Push JOIN_NTF(6) to every member (including the accepter) so the client
  // transitions to the team lobby. broadcastGroupInfo already sent GROUPINFO(14)
  // inside groups.join(), but the client needs JOIN_NTF specifically to navigate.
  const group = groups.getGroupForAccount(ctx.account.uid || ctx.account.account_id);
  if (group) {
    for (const m of group.members) {
      const uid = Number(m.account.uid || m.account.account_id);
      try {
        ctx.gateway.notify(uid, EProtocol.GROUP, EGroup.JOIN_NTF, 'tcp.GroupInfo', info);
      } catch (e) {
        ctx.logger.warn(`[group] JOIN_NTF error to uid=${uid}: ${e.message}`);
      }
    }
  }

  return null; // ACCEPT(4) reply is a client no-op; JOIN_NTF(6) above drives the transition
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.ACCEPT,            // 4
  reqType: 'tcp.GroupAcceptReq',
  handler
};

