'use strict';

/**
 * GROUP / REFUSE (GroupRefuseReq).
 * Called when an invited player rejects a Duo/Squad invitation.
 */

const { EProtocol, EGroup } = require('../protocol');

async function handler(reqObj, ctx) {
  ctx.logger.info(`[group] REFUSE uid=${ctx.account.uid} group_id=${reqObj ? reqObj.group_id : 0}`);
  return null; // No-op, fire-and-forget
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.REFUSE,            // 5
  reqType: 'tcp.GroupRefuseReq',
  handler
};
