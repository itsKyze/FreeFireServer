'use strict';

/**
 * GROUP / CREATE (GroupCreateReq -> GroupInfo).
 * Called when a player selects Duo or Squad in the lobby to form a team.
 * Responds with GroupInfo (cmd = 1 CREATE) marking the player as Captain.
 * A follow-up GROUPINFO (14) notify is sent after a short delay so the lobby
 * team panel fully populates and the captain sees the crown + START button.
 */

const { EProtocol, EGroup, EMatchmaking } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  ctx.logger.info(`[GroupCreate] reqObj = ${JSON.stringify(reqObj)}`);
  const groupInfo = groups.create(ctx.account, reqObj, ctx.gateway);

  // Follow-up GROUPINFO after the CREATE reply to fully populate the team panel.
  const uid = Number(ctx.account.uid || ctx.account.account_id);
  const group = groups.getGroupForAccount(uid);
  if (group && ctx.gateway) {
    setTimeout(() => {
      groups.broadcastGroupInfo(group, ctx.gateway);
      // The client requests GameOpeningInfo before it has joined a lobby team.
      // Push the same open-mode data once the captain's GroupInfo is installed,
      // otherwise its mode picker remains locked until a later reconnect.
      const opening = require('./GameOpeningInfo').handler({
        region: ctx.region || '',
        language: reqObj.language || 'en'
      }, ctx);
      ctx.gateway.notify(uid, EProtocol.MATCHMAKING, EMatchmaking.GAMEOPENINGINFO,
        'GameOpeningInfoRes', opening, 0);
      if (ctx.gateway.notify) {
        ctx.gateway.notify(uid, 18, 5, 'tcp.JoinWorldChanNtf', {
          channel_id: 0,
          left_talk_times_default: 999,
          left_talk_times_fast: 999,
          daily_msg_limit_default: 999,
          daily_msg_limit_fast: 999,
          enable_custom_msg: true
        }, 0);
      }
    }, 100);
  }

  return groupInfo;
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.CREATE,            // 1
  reqType: 'tcp.GroupCreateReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.CREATE,            // 1
  handler
};
