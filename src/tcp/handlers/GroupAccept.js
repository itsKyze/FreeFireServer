'use strict';

/**
 * GROUP / ACCEPT (GroupAcceptReq -> GroupInfo).
 * Called when an invited player accepts a Duo/Squad invitation or joins via Team Code.
 *
 * Responds with the joined GroupInfo directly as the RPC reply (subcmd = ACCEPT = 4).
 * The client's accept callback resolves this response to switch the player's UI from
 * the Solo lobby into the Duo/Squad Team lobby.
 *
 * Additionally, we broadcast a GROUPINFO (14) notify to ALL members (including the captain)
 * so their team panel refreshes immediately and the captain can see the new member and
 * the START button remains active.
 */

const { EProtocol, EGroup, EGroupErr } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const target = (reqObj && (reqObj.group_id || reqObj.partic_group_id || reqObj.inviter_account_id)) || 0;
  const groupCode = reqObj && reqObj.group_code ? reqObj.group_code : null;

  const result = groups.join(ctx.account, target, ctx.gateway, groupCode);
  if (!result || result.error || !result.info) {
    ctx.ret = (result && result.error) || EGroupErr.NOGROUP || 2;
    return {};
  }

  // Broadcast a refreshed GROUPINFO to ALL members (including the captain) after a
  // short delay so the invitee's ACCEPT reply is delivered first. This ensures the
  // captain's team lobby panel sees the joiner and keeps the START button enabled.
  const group = result.group;
  if (group && ctx.gateway) {
    setTimeout(() => {
      groups.broadcastGroupInfo(group, ctx.gateway);
    }, 200);
  }

  return result.info;
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.ACCEPT,            // 4
  reqType: 'tcp.GroupAcceptReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.ACCEPT,            // 4
  handler
};

