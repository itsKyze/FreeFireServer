'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const clanId = Number(account.clan_id || account.clan?.id || 0);
  const changeeId = Number(reqObj?.changee_id || 0);
  const targetType = Number(reqObj?.target_type || 1);
  if (!clanId || !changeeId || changeeId === Number(account.uid)) return {};

  const clan = await getRepo().getClanById(clanId);
  if (!clan || Number(clan.owner_id) !== Number(account.uid)) {
    ctx.ret = 2;
    return {};
  }

  // 1 = normal, 2 = vice captain, 3 = captain, 4 = deputy captain.
  // Captain transfer has its own ReassignCaptain endpoint, so never allow
  // this endpoint to manufacture a second captain.
  if (![1, 2, 4].includes(targetType)) return {};

  const ok = await getRepo().changeClanMemberRole(clanId, changeeId, targetType);
  if (ok) ctx.logger.info(`[ChangeMemberTypeByCaptain] clan=${clanId} uid=${account.uid} target=${changeeId} type=${targetType}`);
  return {};
}

module.exports = {
  endpoint: 'ChangeMemberTypeByCaptain',
  reqType: 'CSChangeMemberTypeReq',
  resType: 'Empty',
  handler
};
