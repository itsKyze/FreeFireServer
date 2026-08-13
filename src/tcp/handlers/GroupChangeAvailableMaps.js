'use strict';

/**
 * GROUP / CHANGEAVAILABLEMAPS (GroupChangeAvailableMapsReq -> GroupChangeAvailableMapsNtf).
 * Called when a player updates their list of available/downloaded maps in the lobby.
 */

const { EProtocol, EGroup } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const maps = (reqObj && reqObj.available_maps) || [];
  return groups.changeAvailableMaps(ctx.account, maps, ctx.gateway);
}

module.exports = {
  protocol: EProtocol.GROUP,                      // 5
  subcmd: EGroup.CHANGEAVAILABLEMAPS,             // 29
  reqType: 'tcp.GroupChangeAvailableMapsReq',
  resType: 'tcp.GroupChangeAvailableMapsNtf',
  resCmd: EGroup.CHANGEAVAILABLEMAPS_NTF,         // 30
  handler
};
