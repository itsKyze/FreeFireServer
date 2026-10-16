/**
 * GetPlayerBriefInfo (AccountIDReq -> AccountBriefInfo)
 *
 * The 1.69.1 client uses UIModelProfile::RequestPlayerBriefInfo (cmd 0xA7)
 * for the compact player card shown in the lobby/profile flow. Previously this
 * endpoint was left on the generic stub, which returned an empty
 * AccountBriefInfo. As a result AccountInfoBasic was missing entirely there,
 * including field 13 (clan_name), so the clan name under the nickname stayed
 * blank even when the account had clan data.
 */

'use strict';

const { getRepo } = require('../db/repo');
const { requireAccount, buildAccountInfoBasic, DEFAULT_REGION } = require('./_shared');

const LEGACY_BATTLE_DEFAULT = [1101,1102,1103,1104,1105,1106,1107,1108,1109,1110];
const LEGACY_SOCIAL_DEFAULT = [2101,2102,2103,2104,2105,2106,2107,2108];
function cleanSelectedTags(list, legacy) {
  const a = Array.isArray(list) ? list.map(Number).filter(Number.isFinite) : [];
  if (a.length === legacy.length && a.every((v, i) => v === legacy[i])) return [];
  return a;
}

function buildSocial(acc) {
  const s = acc.social || {};
  const tags = cleanSelectedTags(s.battle_tag, LEGACY_BATTLE_DEFAULT);
  const counts = Array.isArray(s.battle_tag_count) && s.battle_tag_count.length
    ? s.battle_tag_count.map(Number).filter(Number.isFinite)
    : Array(10).fill(499);

  return {
    account_id: Number(acc.uid || acc.account_id || 0),
    gender: Number(s.gender || 0),
    language: Number(s.language || 0),
    time_online: Number(s.time_online || 0),
    time_active: Number(s.time_active || 0),
    battle_tag: tags,
    social_tag: cleanSelectedTags(s.social_tag, LEGACY_SOCIAL_DEFAULT),
    mode_prefer: Number(s.mode_prefer || 0),
    signature: s.signature == null ? '' : String(s.signature),
    rank_show: Number(s.rank_show || 0),
    battle_tag_count: counts
  };
}

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  try { await getRepo().repairLegacyClan(account); } catch (e) { ctx.logger.warn(`[profile] clan repair uid=${account.uid}: ${e.message}`); }

  const targetId = Number(reqObj && reqObj.account_id || 0);
  let target = account;

  if (targetId > 0 && targetId !== Number(account.uid)) {
    target = await getRepo().getById(targetId);
    if (target) { try { await getRepo().repairLegacyClan(target); } catch (_) {} }
    if (!target) {
      ctx.logger.warn(`[profile] GetPlayerBriefInfo target uid=${targetId} not found`);
      return {};
    }
  }

  const basic = buildAccountInfoBasic(target);
  // Prefer the relational clans table when available; account.state can lag after
  // membership changes, while the lobby card must show the current clan name.
  try {
    const clanId = Number(target.clan_id || (target.clan && target.clan.id) || 0);
    if (clanId && getRepo().getClanById) {
      const row = await getRepo().getClanById(clanId);
      if (row && row.name) basic.clan_name = String(row.name);
    }
  } catch (e) { ctx.logger.warn(`[profile] clan lookup uid=${target.uid}: ${e.message}`); }
  // Keep the same region semantics as GetAccountInfoByAccountID: this is one
  // private-server world, so a compact card should not fail a same-region UI
  // check merely because the target account has an empty/stale region.
  basic.region = account.region || DEFAULT_REGION;

  return {
    basic_info: basic,
    social_info: buildSocial(target)
  };
}

module.exports = {
  endpoint: 'GetPlayerBriefInfo',
  reqType: 'AccountIDReq',
  resType: 'AccountBriefInfo',
  handler
};
