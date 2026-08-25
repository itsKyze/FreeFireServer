'use strict';

/**
 * GROUP / CREATE (GroupCreateReq -> GroupInfo).
 * Called when a player selects Duo or Squad in the lobby to form a team.
 * Responds with GroupInfo (cmd = 1 CREATE) marking the player as Captain.
 * A follow-up GROUPINFO (14) notify is sent after a short delay so the lobby
 * team panel fully populates and the captain sees the crown + START button.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  ctx.logger.info(`[GroupCreate] reqObj = ${JSON.stringify(reqObj)}`);
  const info = groups.create(ctx.account, reqObj, ctx.gateway);

  // REGRESSION FIX: create() is the ONLY group mutation that did NOT push a
  // follow-up GROUPINFO (14) notify (join/change/kick/invite all do). The client
  // populates the authoritative team-lobby state — captain crown, START/INICIAR
  // button and the mode-select (GameOpeningInfo) unlock — from the GROUPINFO (14)
  // PUSH, treating the CREATE (1) reply only as the Solo->Team scene trigger.
  // Without the push the creator renders as a plain member (READY button, no
  // crown), which is exactly the reported bug. Mirror GroupInvite.js: delay
  // ~150ms so the CREATE reply lands and the team panel is constructed before
  // the notify repopulates it (an immediate push can race the scene transition
  // and be dropped).
  const captainUid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(captainUid);
  if (group && ctx.gateway) {
    setTimeout(() => {
      groups.broadcastGroupInfo(group, ctx.gateway);
    }, 150);
  }

  return info;
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.CREATE,            // 1
  reqType: 'tcp.GroupCreateReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.CREATE,            // 1
  handler
};
