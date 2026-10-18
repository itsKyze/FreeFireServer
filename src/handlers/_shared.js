/**
 * Shared handler helpers + constants.
 *
 * Consolidates every common helper that previously lived (and was duplicated,
 * with slight variations) across login.js and ported_*.js. Endpoint modules
 * `require('./_shared')` and use these instead of re-declaring their own.
 *
 * Duplicated helpers were reconciled into a single SUPERSET that preserves every
 * field any caller relied on:
 *   - buildSelectedItems: union of the ported_0 / ported_2 / ported_9 variants
 *     (keeps shows + emotes from ported_0, and the loadouts->{loadout_id} mapping
 *     from ported_2; loadouts/emotes/shows are only emitted when present, so
 *     callers that never set them are unaffected — proto3 drops empty defaults).
 *   - buildAccountInfoBasic (ported_0) and accountToBasic (ported_8) are KEPT as
 *     separate functions: they target the same proto but were tuned differently
 *     (role/external_type derivation), so both are preserved verbatim.
 *   - buildAvatarProfile (ported_9) and mapProfileToAvatarProfile (ported_7) are
 *     likewise preserved separately (different unlocked_level / equiped_skills
 *     handling).
 */

'use strict';

const crypto = require('crypto');
const config = require('../../config/default');
const { applySpecialAccount } = require('./_specialAccount');
const { ensureCurrentBadge, CURRENT_BADGE_ID } = require('../ep/badges');

// --- constants -------------------------------------------------------------

const DEFAULT_REGION = process.env.SERVER_REGION || process.env.DEFAULT_REGION || 'ME';
const TOKEN_TTL = 28800; // seconds (8h), matches reference MajorLoginRes.ttl

// --- time / id helpers -----------------------------------------------------

function nowSecs() {
  return Math.floor(Date.now() / 1000);
}

function nowMs() {
  return Date.now();
}

function newToken() {
  return crypto.randomBytes(24).toString('hex');
}

function randInt(n) {
  return Math.floor(Math.random() * n);
}

// --- request / transport helpers -------------------------------------------

function serverUrl(ctx) {
  // Explicit override wins (e.g. behind a proxy / fixed public URL).
  if (config.protocol && config.protocol.serverUrl) return config.protocol.serverUrl;
  // Otherwise derive from the host the client connected on, but swap the port to
  // the MAIN server's port. This redirects the client off the login server
  // (3001) onto the main server (3002) after MajorLogin, and is also correct for
  // GetLoginData (which runs on main and points its log URLs at main).
  const rawHost = (ctx.req.headers.host || '').trim();
  if (!rawHost) return '';
  const hostNoPort = rawHost.replace(/:\d+$/, '');
  const mainPort = (config.ports && config.ports.main) || 3002;
  return `http://${hostNoPort}:${mainPort}`;
}

/**
 * requireAccount(ctx): return the authenticated player document, or null when
 * the request had no/invalid Bearer token. The router has already resolved and
 * attached ctx.account; handlers on authed endpoints can rely on it being set,
 * but should still guard defensively (returning {} yields a benign empty res).
 */
function requireAccount(ctx) {
  const account = ctx && ctx.account ? ctx.account : null;
  if (account) {
    applySpecialAccount(account);
    // Repair legacy character/skill state before any handler exposes it.
    // Function declarations are hoisted, so the migration can live below.
    if (ensureCharacterSkillProgression(account) && ctx && typeof ctx.savePlayer === 'function') {
      ctx.savePlayer();
    }
  }
  return account;
}

// --- response builders -----------------------------------------------------

/**
 * Build a `SelectedItems` plain object from an account's stored selected_items.
 * Superset of the previous per-file variants:
 *   - scalar + scalar-array fields (avatar_id/skin_color/banner_id/head_pic/
 *     clothes/slots/shows) always emitted,
 *   - loadouts mapped from a flat id array onto repeated tcp.LoadoutInfo
 *     ({loadout_id}) — only when present,
 *   - emotes ({emotes:[...]}) only when present.
 * loadouts/emotes are only included when the store actually holds them, so this
 * never mis-decodes for callers that keep them empty.
 */
function buildSelectedItems(acc) {
  const si = (acc && acc.selected_items) || {};
  const out = {
    avatar_id: si.avatar_id || 0,
    skin_color: si.skin_color || 0,
    banner_id: si.banner_id || 0,
    head_pic: si.head_pic || 0,
    clothes: Array.isArray(si.clothes) ? si.clothes : [],
    slots: Array.isArray(si.slots) ? si.slots : [],
    shows: Array.isArray(si.shows) ? si.shows : [],
    // Selected lobby/game backpack. This is a real SelectedItems field in 1.69.1.
    game_bag_show: Number(si.game_bag_show || acc.game_bag_show || 0)
  };
  if (Array.isArray(si.loadouts) && si.loadouts.length) {
    out.loadouts = si.loadouts.map((id) => ({ loadout_id: id }));
  }
  if (si.emotes && Array.isArray(si.emotes.emotes)) {
    out.emotes = { emotes: si.emotes.emotes };
  }
  return out;
}

/** Build an `AccountInfoBasic` plain object from an account document. (ported_0) */
function buildAccountInfoBasic(acc) {
  const badgeState = ensureCurrentBadge(acc);
  const si = acc.selected_items || {};
  const clan = acc.clan || {};
  return {
    account_id: acc.uid || acc.account_id || 0,
    account_type: acc.account_type || 0,
    nickname: acc.nickname || '',
    external_id: acc.open_id || '',
    region: DEFAULT_REGION,
    level: acc.level || 1,
    exp: acc.exp || 0,
    external_type: acc.external_type || 0,
    external_name: acc.external_name || '',
    external_icon: acc.external_icon || '',
    banner_id: si.banner_id || 0,
    head_pic: si.head_pic || 0,
    clan_name: clan.name || acc.clan_name || '',
    rank: acc.rank || 1,
    ranking_points: acc.ranking_points || 0,
    role: acc.role || 0,
    has_elite_pass: !!acc.elite_pass,
    badge_cnt: badgeState.currentCount,
    badge_id: CURRENT_BADGE_ID,
    season_id: 1,
    liked: 9999,
    is_deleted: false,
    show_rank: true,
    last_login_at: acc.last_login_at ? Math.floor(acc.last_login_at / 1000) : 0,
    external_uid: 0,
    return_at: 0,
    weapon_skin_shows: acc.selected_items && Array.isArray(acc.selected_items.shows) ? acc.selected_items.shows : [],
    game_bag_show: Number(si.game_bag_show || acc.game_bag_show || 0),
    account_prefers: {
      hide_my_lobby: !!(acc.account_prefers && acc.account_prefers.hide_my_lobby),
      pregame_show_choices:
        acc.account_prefers && Array.isArray(acc.account_prefers.pregame_show_choices)
          ? acc.account_prefers.pregame_show_choices.map(Number).filter(Number.isFinite)
          : []
    }
  };
}

/**
 * Build an `AccountInfoBasic` plain object — ported_8 variant (used by clan /
 * search / member endpoints). Differs from buildAccountInfoBasic in how it
 * derives external_type (from open_id_type) and role (from clan role).
 */
function accountToBasic(acc) {
  const badgeState = ensureCurrentBadge(acc);
  const si = acc.selected_items || {};
  return {
    account_id: acc.uid,
    account_type: acc.account_type || 0,
    nickname: acc.nickname || '',
    external_id: acc.open_id || '',
    region: acc.region || '',
    level: acc.level || 1,
    exp: acc.exp || 0,
    external_type: acc.open_id_type ? Number(acc.open_id_type) || 0 : 0,
    external_name: '',
    external_icon: '',
    banner_id: si.banner_id,
    head_pic: si.head_pic,
    clan_name: (acc.clan && acc.clan.name) || acc.clan_name || '',
    rank: acc.rank || 1,
    ranking_points: acc.ranking_points || 0,
    role: (acc.clan && acc.clan.role && acc.clan.role !== 'none' ? 1 : 0),
    has_elite_pass: !!acc.elite_pass,
    badge_cnt: badgeState.currentCount,
    badge_id: CURRENT_BADGE_ID,
    season_id: 1,
    liked: 0,
    is_deleted: false,
    show_rank: true,
    last_login_at: acc.last_login_at ? Math.floor(acc.last_login_at / 1000) : 0,
    external_uid: 0,
    return_at: 0
  };
}

/**
 * Map an account to AccountInfoWithPresence (ported_8 GetFriend). `now` is the
 * presence update time (unix seconds).
 */
function accountToPresence(acc, now) {
  const si = acc.selected_items || {};
  return {
    account_id: acc.uid,
    account_type: acc.account_type || 1,
    nickname: acc.nickname || '',
    external_id: acc.open_id || '',
    external_name: '',
    external_type: acc.open_id_type ? Number(acc.open_id_type) || 0 : 0,
    region: acc.region || '',
    portrait: String(si.head_pic || 902000011),
    level: acc.level || 1,
    exp: acc.exp || 0,
    update_time: now,
    rank: acc.rank || 1,
    ranking_points: acc.ranking_points || 0,
    banner_id: si.banner_id || 901000036,
    head_pic: si.head_pic || 902000011,
    clan_name: (acc.clan && acc.clan.name) || acc.clan_name || '',
    has_elite_pass: !!acc.elite_pass,
    badge_cnt: acc.ep_badge_count || 0,
    badge_id: acc.ep_badge_id || 0,
    is_deleted: false,
    show_rank: true,
    last_login_at: acc.last_login_at ? Math.floor(acc.last_login_at / 1000) : 0,
    external_uid: 0
  };
}

/** Return the selected profile (or the first) from an account document. */
function selectedProfile(acc) {
  const profiles = (acc.profile && acc.profile.profiles) || [];
  return profiles.find((p) => p && p.is_selected) || profiles[0] || null;
}

/**
 * Canonical character -> skill mapping for the 1.69.1 client.
 *
 * The first two seeded characters (Primis/Adam and Eva) do not have a
 * character skill in this build, so their slot-0 skill is 0.  The remaining
 * profiles use the compact skill family base+level (e.g. 2201..2206).
 *
 * This map is deliberately kept server-side instead of trusting a skill_id
 * supplied by an old account state.  Several existing accounts were seeded
 * with avatar IDs in the skill field (102000004/101000001) or with a max-level
 * skill while unlocked_level was still 1.
 */
const CHARACTER_SKILL_BASE_BY_AVATAR = Object.freeze({
  102000004: 0,
  101000001: 0,
  102000005: 400,
  101000005: 100,
  102000006: 300,
  101000006: 200,
  102000007: 700,
  101000007: 500,
  102000008: 800,
  101000008: 900,
  102000009: 1000,
  101000009: 1100,
  102000010: 1300,
  101000010: 1100,
  102000011: 1200,
  101000011: 1400,
  102000012: 1500,
  101000012: 1700,
  102000013: 1800,
  101000013: 1900,
  102000014: 2000,
  101000014: 2100,
  102000015: 2200,
  101000015: 2500,
  102000016: 2300,
  101000016: 2400,
  102000017: 2700,
  101000017: 2600,
  102000018: 2900,
  101000018: 2800,
  102000019: 3000,
  101000019: 3100,
  102000020: 3200,
  101000020: 3500,
  102000021: 3300,
  101000021: 3900,
  102000022: 3400,
  101000022: 4400,
  102000023: 3600,
  101000023: 4800,
  102000024: 3800,
  102000025: 4000,
  102000026: 4100,
  102000027: 4200,
  102000028: 4300,
  102000029: 4500,
  102000030: 4600,
  102000031: 4700,
  102000032: 4900,
  102000033: 5000,
  102000034: 5200
});

const CHARACTER_SKILL_BASES = Object.freeze(
  Array.from(new Set(Object.values(CHARACTER_SKILL_BASE_BY_AVATAR))).filter((v) => v > 0)
);

function characterSkillBase(avatarId) {
  const base = CHARACTER_SKILL_BASE_BY_AVATAR[Number(avatarId)];
  return Number.isFinite(base) ? base : null;
}

function characterSkillId(avatarId, level = 1) {
  const base = characterSkillBase(avatarId);
  if (base == null || base <= 0) return 0;
  const lv = Math.max(1, Math.min(6, Number(level) || 1));
  return base + lv;
}

function isKnownCharacterSkillId(skillId) {
  const id = Number(skillId);
  if (!Number.isInteger(id) || id <= 0) return false;
  return CHARACTER_SKILL_BASES.some((base) => id >= base + 1 && id <= base + 6);
}

function isCharacterSkillForAvatar(skillId, avatarId) {
  const id = Number(skillId);
  const base = characterSkillBase(avatarId);
  if (!Number.isInteger(id) || id <= 0 || base == null) return false;
  return id >= base + 1 && id <= base + 6;
}

/**
 * Repair and normalize persisted character progression.
 *
 * v3 is intentionally stronger than the old v1/v2 migration: it does not
 * trust the previous migration marker.  For every known avatar it derives the
 * slot-0 skill from avatar_id + unlocked_level.  This repairs existing states
 * where skill_id was accidentally saved as the avatar ID or as the wrong
 * level.  Passive slots (1..3) are preserved, but malformed avatar IDs are
 * cleared instead of being advertised as skills.
 */
function ensureCharacterSkillProgression(acc) {
  if (!acc || !acc.profile || !Array.isArray(acc.profile.profiles)) return false;
  if (acc.skill_progression_v3 === true) return false;

  let changed = false;
  for (const profile of acc.profile.profiles) {
    if (!profile) continue;
    const avatarId = Number(profile.avatar_id || 0);
    const knownBase = characterSkillBase(avatarId);
    const rawLevel = Number(profile.unlocked_level);
    const level = Number.isInteger(rawLevel)
      ? Math.max(1, Math.min(6, rawLevel))
      : 1;

    if (profile.unlocked_level !== level) {
      profile.unlocked_level = level;
      changed = true;
    }

    if (!Array.isArray(profile.equiped_skills)) {
      profile.equiped_skills = [];
      changed = true;
    }

    let slot0 = profile.equiped_skills.find((s) => Number(s && s.slot_id) === 0);
    if (!slot0) {
      slot0 = { slot_id: 0, skill_id: 0 };
      profile.equiped_skills.unshift(slot0);
      changed = true;
    }

    const currentSkill = Number(slot0.skill_id || 0);
    // Preserve an explicitly equipped skill when it belongs to this avatar.
    // Older versions always replaced slot-0 with characterSkillId(avatar, level),
    // which could silently undo the skill selected in the lobby before the match.
    // Only synthesize the default skill when the slot is empty or belongs to a
    // different/unknown character.
    const canonical = knownBase == null
      ? currentSkill
      : (isCharacterSkillForAvatar(currentSkill, avatarId)
        ? currentSkill
        : characterSkillId(avatarId, level));
    if (currentSkill !== canonical) {
      slot0.skill_id = canonical;
      changed = true;
    }

    // Keep only valid character-skill IDs in passive slots. This prevents old
    // avatar/item IDs from leaking into CSGetSkillListRes or cmd 101.
    for (const slot of profile.equiped_skills) {
      if (!slot || Number(slot.slot_id) === 0) continue;
      const sid = Number(slot.skill_id || 0);
      if (sid !== 0 && !isKnownCharacterSkillId(sid)) {
        slot.skill_id = 0;
        changed = true;
      }
    }

    profile.equiped_skills.sort((a, b) => Number(a && a.slot_id || 0) - Number(b && b.slot_id || 0));
  }

  acc.skill_progression_v3 = true;
  return changed;
}

/** Map one stored profile doc to the proto AvatarProfile shape. (ported_9) */
function buildAvatarProfile(p) {
  return {
    avatar_id: p.avatar_id || 0,
    unlocked_level: p.unlocked_level || 1,
    skin_color: p.skin_color || 0,
    clothes: Array.isArray(p.clothes) ? p.clothes : [],
    equiped_skills: (Array.isArray(p.equiped_skills) ? p.equiped_skills : []).map((s) => ({
      slot_id: s.slot_id || 0,
      skill_id: s.skill_id || 0
    })),
    is_selected: !!p.is_selected
  };
}

/**
 * Map one stored profile doc to AvatarProfile — ported_7 variant (ChangeClothes).
 * Differs from buildAvatarProfile: unlocked_level defaults to 0 and
 * equiped_skills is passed through unmapped (unknown keys ignored by fromObject).
 */
function mapProfileToAvatarProfile(p) {
  return {
    avatar_id: p.avatar_id || 0,
    unlocked_level: p.unlocked_level || 0,
    skin_color: p.skin_color || 0,
    clothes: Array.isArray(p.clothes) ? p.clothes : [],
    equiped_skills: Array.isArray(p.equiped_skills) ? p.equiped_skills : [],
    is_selected: !!p.is_selected
  };
}

/**
 * Port of sync_selected_items_from_profile (htpp.py:842) — ported_6. Copies the
 * profile's avatar/skin/clothes onto selected_items and rebuilds the 16-slot
 * skill layout from the profile's equipped skills.
 */
function syncSelectedItemsFromProfile(account, profile) {
  if (!profile) return;
  if (!account.selected_items) account.selected_items = {};
  const selected = account.selected_items;
  selected.avatar_id = profile.avatar_id || 0;
  selected.skin_color = profile.skin_color || 0;
  selected.clothes = Array.isArray(profile.clothes) ? profile.clothes : [];

  // The first four entries are the character skill slots. Keep the remaining
  // loadout/skin entries intact, but always rebuild 0..3 from AvatarProfile so
  // an EquipSkill/UnlockSkillSlot request cannot leave stale lobby-only values.
  const oldSlots = Array.isArray(selected.slots) ? selected.slots.slice() : [];
  const slots = new Array(16).fill(0);
  for (let i = 4; i < Math.min(oldSlots.length, slots.length); i++) {
    slots[i] = Number(oldSlots[i]) || 0;
  }
  for (const skill of profile.equiped_skills || []) {
    const slotId = Number(skill && skill.slot_id);
    if (Number.isInteger(slotId) && slotId >= 0 && slotId < 4) {
      slots[slotId] = Number(skill && skill.skill_id) || 0;
    }
  }
  selected.slots = slots;
}

/**
 * Merge the selected profile's equipped character skills into the match/lobby
 * slots array while preserving non-skill entries (weapon skins/loadout items).
 * Slots 0..3 are the four character-skill slots; remaining entries are kept.
 */
function ensureSkillSlots(account, rawSlots) {
  const slots = Array.isArray(rawSlots) ? rawSlots.slice() : [];
  const profile = selectedProfile(account || {});
  const equipped = profile && Array.isArray(profile.equiped_skills)
    ? profile.equiped_skills
    : [];

  // The client expects a stable 16-slot layout. Do not truncate an existing
  // array with additional entries, but pad short/missing arrays to 16 entries.
  while (slots.length < 16) slots.push(0);

  for (const item of equipped) {
    if (!item) continue;
    const slotId = Number(item.slot_id);
    if (!Number.isInteger(slotId) || slotId < 0 || slotId > 3) continue;
    const skillId = Number(item.skill_id) || 0;
    slots[slotId] = skillId;
  }

  return slots;
}

module.exports = {
  // constants
  DEFAULT_REGION,
  TOKEN_TTL,
  // time / id
  nowSecs,
  nowMs,
  newToken,
  randInt,
  // request / transport
  serverUrl,
  requireAccount,
  // response builders
  buildSelectedItems,
  buildAccountInfoBasic,
  accountToBasic,
  accountToPresence,
  selectedProfile,
  ensureSkillSlots,
  ensureCharacterSkillProgression,
  characterSkillBase,
  characterSkillId,
  isKnownCharacterSkillId,
  buildAvatarProfile,
  mapProfileToAvatarProfile,
  syncSelectedItemsFromProfile
};
