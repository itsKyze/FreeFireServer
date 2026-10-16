'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const clanId = Number(account.clan_id || account.clan?.id || 0);
  const removeeId = Number(req?.removee_id || req?.account_id || 0);
  if (!clanId || !removeeId || removeeId === Number(account.uid)) return {};

  const clan = await getRepo().getClanById(clanId);
  if (!clan || Number(clan.owner_id) !== Number(account.uid)) {
    ctx.ret = 2;
    return {};
  }

  // Captain cannot be kicked. Everybody else can be removed by the captain.
  if (Number(clan.owner_id) === removeeId) return {};

  await getRepo().removeClanMember(clanId, removeeId);
  ctx.logger.info(`[RemoveClanMember] clan=${clanId} captain=${account.uid} removed=${removeeId}`);
  return {};
}

module.exports = {
  endpoint: 'RemoveClanMember',
  reqType: 'CSRemoveClanMemberReq',
  resType: 'Empty',
  handler
};
