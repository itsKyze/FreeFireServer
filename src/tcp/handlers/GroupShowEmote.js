'use strict';

/**
 * GROUP / SHOWEMOTE (ShowEmoteReq -> ShowEmoteNtf).
 * Called when a player in the lobby triggers an emote/dance.
 * Broadcasts the emote to all teammates so everyone in the lobby sees the animation.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const emoteId = (reqObj && reqObj.emote_id) || 0;
  const randomList = (reqObj && reqObj.random_id_list) || [];
  return groups.showEmote(ctx.account, emoteId, randomList, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,          // 5
  subcmd: EGroup.SHOWEMOTE,           // 21
  reqType: 'ShowEmoteReq',
  resType: 'ShowEmoteNtf',
  resCmd: EGroup.SHOWEMOTE_NTF,       // 22
  handler
};
