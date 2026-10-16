'use strict';

const { requireAccount } = require('./_shared');

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function arr(v) {
  return Array.isArray(v) ? v.map(Number).filter(Number.isFinite) : [];
}

const LEGACY_BATTLE_DEFAULT = [1101,1102,1103,1104,1105,1106,1107,1108,1109,1110];
const LEGACY_SOCIAL_DEFAULT = [2101,2102,2103,2104,2105,2106,2107,2108];
function cleanSelectedTags(list, legacy) {
  const a = Array.isArray(list) ? list.map(Number).filter(Number.isFinite) : [];
  if (a.length === legacy.length && a.every((v, i) => v === legacy[i])) return [];
  return a;
}

function buildSocial(account) {
  const s = account.social || {};
  const tags = cleanSelectedTags(s.battle_tag, LEGACY_BATTLE_DEFAULT);
  const counts = Array.isArray(s.battle_tag_count) && s.battle_tag_count.length
    ? s.battle_tag_count.map(Number).filter(Number.isFinite)
    : Array(10).fill(499);

  return {
    account_id: Number(account.uid || account.account_id || 0),
    gender: num(s.gender),
    language: num(s.language),
    time_online: num(s.time_online),
    time_active: num(s.time_active),
    battle_tag: tags,
    social_tag: cleanSelectedTags(s.social_tag, LEGACY_SOCIAL_DEFAULT),
    mode_prefer: num(s.mode_prefer),
    signature: s.signature == null ? '' : String(s.signature),
    rank_show: num(s.rank_show),
    battle_tag_count: counts
  };
}

/**
 * CSUpdateSocialBasicInfoReq -> CSSocialBasicInfoRes
 *
 * endpoint_map.json has reqType=null for cmd 369, but proto.proto contains the
 * complete CSUpdateSocialBasicInfoReq definition. We explicitly bind it here
 * so the router decodes the request and persists every field in accounts.state.
 */
async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const old = account.social || {};
  const next = {
    gender: num(reqObj.gender, num(old.gender)),
    language: num(reqObj.language, num(old.language)),
    time_online: num(reqObj.time_online, num(old.time_online)),
    time_active: num(reqObj.time_active, num(old.time_active)),
    battle_tag: Array.isArray(reqObj.battle_tag) && reqObj.battle_tag.length ? arr(reqObj.battle_tag) : cleanSelectedTags(old.battle_tag, LEGACY_BATTLE_DEFAULT),
    social_tag: Array.isArray(reqObj.social_tag) && reqObj.social_tag.length ? arr(reqObj.social_tag) : cleanSelectedTags(old.social_tag, LEGACY_SOCIAL_DEFAULT),
    mode_prefer: num(reqObj.mode_prefer, num(old.mode_prefer)),
    signature: reqObj.signature !== undefined ? String(reqObj.signature || '') : String(old.signature || ''),
    rank_show: num(reqObj.rank_show, num(old.rank_show)),
    battle_tag_count: Array.isArray(old.battle_tag_count)
      ? old.battle_tag_count.map(Number).filter(Number.isFinite)
      : []
  };

  // battle_tag_count is the unlock/progress vector for the fixed 10 battle styles,
  // not a vector whose length follows the currently selected tags. Keep all ten
  // entries so every style remains selectable while battle_tag itself stays empty
  // until the player explicitly chooses styles.
  while (next.battle_tag_count.length < 10) next.battle_tag_count.push(499);
  if (next.battle_tag_count.length > 10) next.battle_tag_count = next.battle_tag_count.slice(0, 10);

  account.social = next;
  if (typeof ctx.savePlayer === 'function') await ctx.savePlayer();

  ctx.logger.info(
    `[UpdateSocialBasicInfo] uid=${account.uid} gender=${next.gender} language=${next.language} mode=${next.mode_prefer}`
  );

  return { info: buildSocial(account) };
}

module.exports = {
  endpoint: 'UpdateSocialBasicInfo',
  reqType: 'CSUpdateSocialBasicInfoReq',
  resType: 'CSSocialBasicInfoRes',
  handler
};
