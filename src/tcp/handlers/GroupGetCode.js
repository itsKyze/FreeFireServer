'use strict';

/**
 * GROUP / GETGROUPCODE  (GetGroupCodeReq -> GetGroupCodeNtf)
 * Generates and returns a 6-digit Team Code (Código de Equipe) for fast team joining.
 */

const { EProtocol, EGroup } = require('../protocol');
const { getGroup, getGroupByAccountId, generateGroupCode } = require('../groups');

function handler(reqObj, ctx) {
  const account = ctx.account;
  if (!account) return { group_code: '' };

  const groupId = reqObj.group_id ? Number(reqObj.group_id) : 0;
  const group = groupId ? getGroup(groupId) : getGroupByAccountId(account.uid);
  if (!group) return { group_code: '' };

  const code = generateGroupCode(group);
  ctx.logger.info(`[group] GroupGetCode uid=${account.uid} group=${group.id} -> code=${code}`);
  return { group_code: code };
}

module.exports = {
  protocol: EProtocol.GROUP,        // 5
  subcmd: EGroup.GETGROUPCODE,      // 31
  resCmd: EGroup.GETGROUPCODE_NTF,  // 32
  reqType: 'GetGroupCodeReq',
  resType: 'GetGroupCodeNtf',
  handler
};
