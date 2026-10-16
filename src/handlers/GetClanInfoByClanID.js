'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');
const { clanIdOf, toInfo, fromRepoRow } = require('./_clan');

/**
 * cmd 0x52 / COW::UIModelClan::RequestDetails
 * Response is proto.ClanInfo directly (NOT ClanInfoBasic and NOT a wrapper).
 */
async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const requested = Number(reqObj?.clan_id || 0);
  const current = clanIdOf(account);
  const clanId = requested || current;

  if (!clanId) {
    ctx.logger.warn(`[GetClanInfoByClanID] uid=${account.uid} no clan_id requested=${requested}`);
    return {};
  }

  try {
    const repo = getRepo();
    const row = repo.getClanById ? await repo.getClanById(clanId) : null;

    if (row) {
      const info = fromRepoRow(row);

      // Keep the response completely deterministic. The client uses ClanInfo
      // itself for the Details screen, so do not return a partial object.
      info.member_num = Number(row.member_num || 0);
      info.clan_id = Number(info.clan_id || clanId);
      info.captain_id = Number(info.captain_id || 0);
      info.create_at = Number(info.create_at || 0);

      ctx.logger.info(
        `[GetClanInfoByClanID] uid=${account.uid} clan=${info.clan_id} ` +
        `name="${info.clan_name}" members=${info.member_num} ` +
        `level=${info.clan_level} capacity=${info.capacity} ` +
        `captain=${info.captain_id} badge=${info.clan_badge_id}`
      );

      return info;
    }

    ctx.logger.warn(
      `[GetClanInfoByClanID] uid=${account.uid} clan=${clanId} not found in clans table`
    );
  } catch (e) {
    ctx.logger.warn(
      `[GetClanInfoByClanID] DB lookup failed clan=${clanId}: ${e.message}`
    );
  }

  const fallback = toInfo(account);
  if (fallback) {
    ctx.logger.info(
      `[GetClanInfoByClanID] uid=${account.uid} clan=${fallback.clan_id} ` +
      `source=legacy-state name="${fallback.clan_name}"`
    );
    return fallback;
  }

  return {};
}

module.exports = {
  endpoint: 'GetClanInfoByClanID',
  reqType: 'CSClanInfoReq',
  resType: 'ClanInfo',
  handler
};
