/**
 * ModifyClanName (CSModifyClanNameReq -> Empty)
 *
 * The relational clans table is canonical for clan detail responses. Update it
 * first, then mirror the name into account.state for legacy/profile paths.
 */
'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handleModifyClanName(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const name = String(reqObj && reqObj.clan_name || '').trim();
  const clanId = Number(account.clan_id || (account.clan && account.clan.id) || 0);
  if (!clanId || !name) return {};

  try {
    if (getRepo().updateClanName) await getRepo().updateClanName(clanId, name);
  } catch (e) {
    ctx.logger.warn(`[ModifyClanName] relational update failed clan=${clanId}: ${e.message}`);
  }

  if (account.clan) account.clan.name = name;
  account.clan_name = name;
  ctx.savePlayer();
  return {};
}

module.exports = {
  endpoint: 'ModifyClanName',
  reqType: 'CSModifyClanNameReq',
  resType: 'Empty',
  handler: handleModifyClanName
};
