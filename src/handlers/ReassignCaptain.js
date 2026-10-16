'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const clanId = Number(account.clan_id || account.clan?.id || 0);
  const reassigneeId = Number(reqObj?.reassignee_id || 0);
  if (!clanId || !reassigneeId || reassigneeId === Number(account.uid)) return {};

  const clan = await getRepo().getClanById(clanId);
  if (!clan || Number(clan.owner_id) !== Number(account.uid)) {
    ctx.ret = 2;
    return {};
  }

  const ok = await getRepo().reassignClanCaptain(clanId, Number(account.uid), reassigneeId);
  if (!ok) return {};

  // Keep the current session's legacy state coherent immediately. The next
  // GetClanMembers uses clans.owner_id and therefore also fixes the other UID.
  account.clan_captain_id = reassigneeId;
  account.member_type = 1;
  if (account.clan && typeof account.clan === 'object') {
    account.clan.captain_id = reassigneeId;
    account.clan.role = 'member';
  }
  ctx.savePlayer();

  ctx.logger.info(`[ReassignCaptain] clan=${clanId} old=${account.uid} new=${reassigneeId}`);
  return {};
}

module.exports = {
  endpoint: 'ReassignCaptain',
  reqType: 'CSReassignCaptainReq',
  resType: 'Empty',
  handler
};
