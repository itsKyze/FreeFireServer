'use strict';

const { getRepo } = require('../db/repo');
const { requireAccount, buildAccountInfoBasic, selectedProfile } = require('./_shared');
const { normalize, fromRepoRow, toBasicFromInfo } = require('./_clan');
const { normalizePets } = require('./_pet');
const { ensureCurrentBadge, LEGACY_BADGE_ID, CURRENT_BADGE_ID } = require('../ep/badges');

const LEGACY_BATTLE_DEFAULT = [1101,1102,1103,1104,1105,1106,1107,1108,1109,1110];
const LEGACY_SOCIAL_DEFAULT = [2101,2102,2103,2104,2105,2106,2107,2108];
function cleanSelectedTags(list, legacy) {
  const a = Array.isArray(list) ? list.map(Number).filter(Number.isFinite) : [];
  if (a.length === legacy.length && a.every((v, i) => v === legacy[i])) return [];
  return a;
}

function buildSocial(acc) {
  const s = acc.social || {};
  const tags = Array.isArray(s.battle_tag) && s.battle_tag.length ? s.battle_tag.map(Number).filter(Number.isFinite) : [1101,1102,1103,1104,1105,1106,1107,1108,1109,1110];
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
    social_tag: Array.isArray(s.social_tag) && s.social_tag.length ? s.social_tag.map(Number).filter(Number.isFinite) : [2101,2102,2103,2104,2105,2106,2107,2108],
    mode_prefer: Number(s.mode_prefer || 0),
    signature: s.signature == null ? '' : String(s.signature),
    rank_show: Number(s.rank_show || 0),
    battle_tag_count: counts
  };
}

async function handleGetPlayerPersonalShow(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  try { await getRepo().repairLegacyClan(account); } catch (e) { ctx.logger.warn(`[profile] clan repair uid=${account.uid}: ${e.message}`); }

  const targetId = Number(reqObj && reqObj.account_id || 0);
  let acc = account;
  if (targetId > 0 && targetId !== Number(account.uid)) {
    acc = await getRepo().getById(targetId);
    if (!acc) {
      // Do not silently fall back to the requester. The client can otherwise
      // show the local player's profile when another player's UID is invalid.
      ctx.logger.warn(`[profile] GetPlayerPersonalShow target uid=${targetId} not found`);
      return {};
    }
  }

  // Refresh the compact clan name from PostgreSQL when possible.
  let dbClan = null;
  try {
    const clanId = Number(acc.clan_id || (acc.clan && acc.clan.id) || 0);
    if (clanId && getRepo().getClanById) dbClan = await getRepo().getClanById(clanId);
  } catch (e) { ctx.logger.warn(`[profile] clan lookup uid=${acc.uid}: ${e.message}`); }

  const rawSelectedItems = acc.selected_items && typeof acc.selected_items === 'object'
    ? acc.selected_items
    : {};
  const prof = selectedProfile(acc);
  // Some older account states saved the equipped outfit only in
  // profile.profiles; others saved it only in selected_items. Merge both
  // representations so the guild member preview receives the same avatar,
  // skin and clothing IDs as the lobby.
  const selectedItems = {
    ...rawSelectedItems,
    avatar_id: Number(rawSelectedItems.avatar_id || (prof && prof.avatar_id) || 0),
    skin_color: Number(rawSelectedItems.skin_color ?? (prof && prof.skin_color) ?? 0),
    clothes: Array.isArray(rawSelectedItems.clothes) && rawSelectedItems.clothes.length
      ? rawSelectedItems.clothes
      : (Array.isArray(prof && prof.clothes) ? prof.clothes : []),
    banner_id: Number(rawSelectedItems.banner_id || acc.banner_id || 0),
    head_pic: Number(rawSelectedItems.head_pic || acc.head_pic || 0)
  };
  const res = {
    basic_info: {
      ...buildAccountInfoBasic(acc),
      ...(dbClan && dbClan.name ? { clan_name: String(dbClan.name) } : {}),
      // 1.69.1 PersonalShow carries the displayed backpack through
      // AccountInfoBasic.game_bag_show (field 38). Keep it explicit here so
      // profile responses never lose the persisted lobby backpack.
      game_bag_show: Number(selectedItems.game_bag_show || acc.game_bag_show || 0)
    },
    ranking_leaderboard_pos: 1,
    news: [],
    history_ep_info: [],
    social_info: buildSocial(acc)
  };

  // AccountInfoBasic already carries the CURRENT EP 44 badge.
  // Keep only the previous EP 47 in history, otherwise the client renders
  // the current 44 twice (once from basic_info and once from history_ep_info).
  const { legacyCount } = ensureCurrentBadge(acc);
  res.history_ep_info = [{
    ep_event_id: 47,
    owned_pass: true,
    ep_badge: LEGACY_BADGE_ID,
    badge_cnt: legacyCount
  }];

  // AccountPersonalShowInfo has a dedicated tcp.PetInfo field (8). The old
  // implementation intentionally omitted it, so the pet was visible in the
  // lobby but disappeared from the personal profile. Read the same persisted
  // selected pet used by the lobby/match handoff.
  try {
    const selectedPet = normalizePets(acc).selected;
    if (selectedPet) {
      // Only emit fields that actually exist in tcp.PetInfo. Do not pass the
      // internal `is_selected` / `selected_skill_id` flags into this nested
      // message: older 1.69.1 protobuf decoders are strict about this object
      // when opening the local personal-profile page.
      res.pet_info = {
        id: Number(selectedPet.id || 0),
        name: String(selectedPet.name || ''),
        level: Math.max(1, Number(selectedPet.level || 1)),
        exp: Math.max(0, Number(selectedPet.exp || 0)),
        skin_id: Math.max(0, Number(selectedPet.skin_id || 0)),
        actions: Array.isArray(selectedPet.actions)
          ? selectedPet.actions.map(Number).filter(Number.isFinite).filter(x => x > 0)
          : [],
        skills: Array.isArray(selectedPet.skills)
          ? selectedPet.skills.map(s => ({
              skill_id: Number(s && (s.skill_id ?? s.id) || 0),
              skill_level: Math.max(1, Number(s && s.skill_level || 1))
            })).filter(s => Number.isFinite(s.skill_id) && s.skill_id > 0)
          : []
      };
    }
  } catch (e) {
    ctx.logger.warn(`[profile] pet_info build uid=${acc.uid}: ${e.message}`);
  }

  // The clan member screen opens this endpoint after the player row is
  // selected. Older accounts may have no selected profile entry even though
  // selected_items contains the character/clothes that are actually shown in
  // the lobby. Always return a valid AvatarProfile in that case instead of an
  // empty profile (the 1.69.1 client keeps the right panel on "Загрузка").
  const siAvatar = Number(selectedItems.avatar_id || 0);
  const fallbackAvatar = siAvatar || 102000004;
  res.profile_info = {
      avatar_id: Number((prof && prof.avatar_id) || fallbackAvatar),
      unlocked_level: Math.max(1, Number((prof && prof.unlocked_level) || 1)),
      skin_color: Number((prof && prof.skin_color) ?? selectedItems.skin_color ?? 0),
      is_selected: true,
      clothes: Array.isArray(selectedItems.clothes) && selectedItems.clothes.length
        ? selectedItems.clothes
        : (Array.isArray(prof && prof.clothes) ? prof.clothes : []),
      equiped_skills: Array.isArray(prof && prof.equiped_skills)
        ? prof.equiped_skills.map((s) => ({
            slot_id: Number(s && s.slot_id || 0),
            skill_id: Number(s && s.skill_id || 0)
          }))
        : []
  };

  const clan = normalize(acc);
  if (dbClan) {
    const full = fromRepoRow(dbClan);
    const basic = toBasicFromInfo(full);
    if (basic) res.clan_basic_info = basic;

    // AccountPersonalShowInfo has a separate captain_basic_info field. Supplying
    // it from the relational owner prevents the clan page/profile flow from
    // falling back to a client-side placeholder captain/clan state.
    try {
      const captain = getRepo().getClanCaptainByClanId
        ? await getRepo().getClanCaptainByClanId(Number(full.clan_id))
        : null;
      if (captain) {
        const captainBasic = buildAccountInfoBasic(captain);
        captainBasic.clan_name = String(full.clan_name || '');
        res.captain_basic_info = captainBasic;
      }
    } catch (e) {
      ctx.logger.warn(`[profile] captain lookup clan=${full.clan_id}: ${e.message}`);
    }
  } else if (clan && clan.id) {
    res.clan_basic_info = toBasicFromInfo({
      clan_id: clan.id,
      clan_name: clan.name,
      captain_id: clan.captain_id || acc.uid,
      clan_level: clan.level,
      capacity: clan.capacity,
      member_num: clan.members.length,
      honor_point: clan.honor_point
    });
  }

  return res;
}

module.exports = {
  endpoint: 'GetPlayerPersonalShow',
  reqType: 'AccountIDReq',
  resType: 'AccountPersonalShowInfo',
  handler: handleGetPlayerPersonalShow
};
