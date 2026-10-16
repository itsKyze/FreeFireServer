'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

/**
 * Persist every editable field from the 1.69.1 Clan settings screen.
 * The old patch only wrote slogan/announcement, so the UI immediately
 * reloaded stale entry/rank/play-style values and could report a generic
 * "Not implemented" state when it tried to save the rest of the form.
 */
async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const clanId = Number(reqObj && reqObj.clan_id || account.clan_id || account.clan?.id || 0);
  if (!clanId) return {};

  const repo = getRepo();
  let clan = null;
  try { clan = repo.getClanById ? await repo.getClanById(clanId) : null; }
  catch (e) { ctx.logger.warn(`[ModifyClanInfo] clan lookup failed: ${e.message}`); }

  if (!clan || Number(clan.owner_id) !== Number(account.uid)) {
    ctx.ret = 37; // NOTGROUPCAPTAIN-style permission error used by the client UI.
    return {};
  }

  const patch = {};
  if (reqObj.announcement != null) patch.announcement = String(reqObj.announcement);
  if (reqObj.slogan != null) patch.slogan = String(reqObj.slogan);
  if (reqObj.entry_type != null) patch.entry_type = Number(reqObj.entry_type);
  if (reqObj.area_id != null) patch.area_id = Number(reqObj.area_id);
  if (reqObj.play_style != null) patch.play_style = Number(reqObj.play_style);
  if (reqObj.entry_level != null) patch.entry_level = Number(reqObj.entry_level);
  if (reqObj.entry_rank != null) patch.entry_rank = Number(reqObj.entry_rank);
  if (reqObj.clan_badge_id != null) patch.clan_badge_id = Number(reqObj.clan_badge_id);
  if (reqObj.entry_cs_rank != null) patch.entry_cs_rank = Number(reqObj.entry_cs_rank);

  try {
    if (Object.keys(patch).length && repo.updateClanMeta) await repo.updateClanMeta(clanId, patch);
  } catch (e) {
    ctx.logger.warn(`[ModifyClanInfo] relational update failed clan=${clanId}: ${e.message}`);
    ctx.ret = 5;
    return {};
  }

  if (account.clan && Number(account.clan.id) === clanId) Object.assign(account.clan, patch);
  account.clan_id = clanId;
  account.clan_name = String(clan.name || account.clan_name || '');
  ctx.savePlayer();
  return {};
}

module.exports = {
  endpoint: 'ModifyClanInfo',
  reqType: 'CSModifyClanInfoReq',
  resType: 'Empty',
  handler
};
