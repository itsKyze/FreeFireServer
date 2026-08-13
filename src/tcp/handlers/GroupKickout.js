'use strict';

/**
 * GROUP / KICKOUT (KickOutReq -> GroupInfo).
 * Called when the team captain kicks a member from the lobby team.
 */

const { EProtocol, EGroup, EGroupErr } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const kickoutId = reqObj ? reqObj.kickout_id : 0;
  const result = groups.kick(ctx.account, kickoutId, ctx.gateway);

  if (!result || result.error || !result.info) {
    ctx.ret = (result && result.error) || EGroupErr.NOTGROUPCAPTAIN || 37;
    return {};
  }

  return result.info;
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.KICKOUT,           // 35
  reqType: 'KickOutReq',
  resType: 'tcp.GroupInfo',
  resCmd: EGroup.KICKOUT,           // 35
  handler
};
