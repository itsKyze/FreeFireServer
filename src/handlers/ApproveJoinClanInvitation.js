'use strict';
const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const clanId = Number(req && req.clan_id || 0);
  const inviterId = Number(req && req.inviter_id || 0);
  if (!clanId || !inviterId) return {};
  const repo = getRepo();
  try {
    const clan = await repo.getClanById(clanId);
    if (!clan || Number(clan.owner_id) !== inviterId || Number(account.clan_id || 0)) { ctx.ret = 2; return {}; }
    await repo.addClanMember(clanId, account.uid, 0);
    account.clan_id = clanId;
    account.member_type = 0;
    account.clan_name = String(clan.name || '');
    account.clan = { id: clanId, name: account.clan_name, captain_id: Number(clan.owner_id), level: Number(clan.meta?.clan_level || 1), capacity: Number(clan.meta?.capacity || 40), members: [] };
    account.clan_invites = Array.isArray(account.clan_invites) ? account.clan_invites.filter(x => Number(x.clan_id) !== clanId) : [];
    ctx.savePlayer();
    return { clan_channel_secret: '' };
  } catch (e) { ctx.logger.warn(`[ApproveJoinClanInvitation] ${e.message}`); ctx.ret = 5; return {}; }
}
module.exports = { endpoint:'ApproveJoinClanInvitation', reqType:'CSProcessInviteToClanReq', resType:'CSProcessInviteToClanRes', handler };
