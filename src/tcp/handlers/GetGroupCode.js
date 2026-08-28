'use strict';

/**
 * GROUP / GETGROUPCODE (GetGroupCodeReq -> GetGroupCodeNtf).
 * Called when the team captain clicks Fast Team / Team Code to generate or fetch a team code.
 */

const { EProtocol, EGroup, EGroupErr } = require('../protocol');
const groups = require('../groups');

async function handler(reqObj, ctx) {
  const result = groups.getGroupCode(ctx.account, ctx.gateway);
  if (!result || !result.code) {
    ctx.ret = EGroupErr.NOAVAILABLEGROUPCODE || 36;
    return { group_code: '' };
  }

  ctx.logger.info(`[group] GetGroupCode uid=${ctx.account.uid} -> code=${result.code}`);

  // Also broadcast GETGROUPCODE_NTF (32) to group members if applicable
  if (result.group && ctx.gateway) {
    groups.broadcastToGroup(
      result.group,
      ctx.gateway,
      EGroup.GETGROUPCODE_NTF,
      'tcp.GetGroupCodeNtf',
      { group_code: result.code }
    );
  }

  return {
    group_code: result.code
  };
}

module.exports = {
  protocol: EProtocol.GROUP,              // 5
  subcmd: EGroup.GETGROUPCODE,            // 31
  reqType: 'tcp.GetGroupCodeReq',
  resType: 'tcp.GetGroupCodeNtf',
  resCmd: EGroup.GETGROUPCODE,            // 31 (direct RPC reply on requested subcmd)
  handler
};
