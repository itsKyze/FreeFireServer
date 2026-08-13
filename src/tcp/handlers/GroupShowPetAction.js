'use strict';

/**
 * GROUP / SHOWPETACTION (ShowPetActionReq -> ShowPetActionNtf).
 * Called when a player in the lobby triggers their pet's action/emote.
 * Broadcasts the pet action to all teammates in the lobby.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const actionId = (reqObj && reqObj.action_id) || 0;
  return groups.showPetAction(ctx.account, actionId, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,            // 5
  subcmd: EGroup.SHOWPETACTION,         // 23
  reqType: 'ShowPetActionReq',
  resType: 'ShowPetActionNtf',
  resCmd: EGroup.SHOWPETACTION_NTF,     // 24
  handler
};
