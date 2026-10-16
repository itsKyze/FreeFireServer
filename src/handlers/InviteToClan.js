'use strict';
const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const clanId = Number(account.clan_id || account.clan?.id || 0);
  const inviteeId = Number(req && req.invitee_id || 0);
  if (!clanId || !inviteeId) return {};
  const repo = getRepo();
  try {
    const clan = await repo.getClanById(clanId);
    if (!clan || Number(clan.owner_id) !== Number(account.uid)) { ctx.ret = 37; return {}; }
    const target = await repo.getById(inviteeId);
    if (!target || Number(target.clan_id || 0)) { ctx.ret = 2; return {}; }
    // Keep the invitation in the target's mail/state so it survives a gateway hop.
    target.clan_invites = Array.isArray(target.clan_invites) ? target.clan_invites : [];
    if (!target.clan_invites.some(x => Number(x.clan_id) === clanId)) {
      target.clan_invites.push({ clan_id: clanId, clan_name: String(clan.name || ''), inviter_id: Number(account.uid), created_at: Date.now() });
      await repo.save(target);
    }
  } catch (e) { ctx.logger.warn(`[InviteToClan] ${e.message}`); ctx.ret = 5; }
  return {};
}
module.exports = { endpoint:'InviteToClan', reqType:'CSInviteToClanReq', resType:'Empty', handler };
