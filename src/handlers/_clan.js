'use strict';

// Canonical clan adapter. Older accounts in this project store membership in
// top-level state fields (clan_id/member_type/join_at/region/honor_point),
// while newer code uses state.clan. Always accept both shapes.

function num(v, d = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

function clanIdOf(account) {
  // PostgreSQL accounts.clan_id is the canonical membership value.  The JSON
  // state may be stale after migrations/old fixes, so never let state.clan.id
  // override the relational value.
  const indexed = num(account && account.clan_id || 0);
  if (indexed) return indexed;
  return num(account && account.clan && account.clan.id || 0);
}

function membersOf(account) {
  const c = account && account.clan;
  if (c && Array.isArray(c.members) && c.members.length) return c.members;
  // Legacy/root state has no members array. At minimum the current account is
  // a real member; do not fabricate other accounts.
  const id = clanIdOf(account);
  return id ? [{ account_id: num(account.uid || account.account_id), member_type: num(account.member_type || 1), join_at: num(account.join_at || 0), honor_point: num(account.honor_point || 0), race_point: num(account.race_point || 0), last_gain_rp_at: num(account.last_gain_rp_at || 0) }] : [];
}

function normalize(account) {
  const c = (account && account.clan) || {};
  const id = clanIdOf(account);
  if (!id) return null;
  const members = membersOf(account);
  return {
    id,
    name: String(c.name || account.clan_name || ''),
    create_at: num(c.create_at || c.created_at || account.clan_create_at || 0),
    captain_id: num(c.captain_id || c.owner_id || account.clan_captain_id || (num(account.member_type || 0) === 1 ? account.uid : 0) || account.uid || 0),
    level: num(c.level || c.clan_level || account.clan_level || 1, 1),
    capacity: num(c.capacity || account.clan_capacity || 40, 40),
    members,
    entry_level: num(c.entry_level || 0),
    entry_type: num(c.entry_type || 0),
    logo: String(c.logo || c.clan_logo || account.clan_logo || ''),
    announcement: String(c.announcement || account.announcement || ''),
    slogan: String(c.slogan || account.slogan || ''),
    region: String(c.region || account.clan_region || account.region || process.env.SERVER_REGION || 'ME'),
    misc: String(c.misc || ''),
    vice_captains: String(c.vice_captains || ''),
    honor_point: num(c.honor_point || account.honor_point || 0),
    race_point: num(c.race_point || account.race_point || 0),
    last_gain_rp_at: num(c.last_gain_rp_at || account.last_gain_rp_at || 0),
    claim_rp_award_at: num(c.claim_rp_award_at || 0),
    area_id: num(c.area_id || 0),
    play_style: num(c.play_style || 0),
    entry_rank: num(c.entry_rank || 0),
    deputy_captain: num(c.deputy_captain || 0),
    clan_arms: num(c.clan_arms || 0),
    clan_badge_id: num(c.clan_badge_id || 0),
    unlocked_clan_badge_infos: Array.isArray(c.unlocked_clan_badge_infos) ? c.unlocked_clan_badge_infos : [],
    entry_cs_rank: num(c.entry_cs_rank || 0)
  };
}

function toInfo(account) {
  const c = normalize(account);
  if (!c) return null;
  const created = num(c.create_at);
  return {
    clan_id: c.id,
    clan_name: c.name,
    create_at: created > 100000000000 ? Math.floor(created / 1000) : created,
    captain_id: c.captain_id,
    clan_level: c.level,
    capacity: c.capacity,
    member_num: c.members.length,
    entry_level: c.entry_level,
    entry_type: c.entry_type,
    clan_logo: c.logo,
    announcement: c.announcement,
    slogan: c.slogan,
    region: c.region,
    misc: c.misc,
    vice_captains: c.vice_captains,
    honor_point: c.honor_point,
    race_point: c.race_point,
    last_gain_rp_at: c.last_gain_rp_at,
    claim_rp_award_at: c.claim_rp_award_at,
    area_id: c.area_id,
    play_style: c.play_style,
    entry_rank: c.entry_rank,
    deputy_captain: c.deputy_captain,
    clan_arms: c.clan_arms,
    clan_badge_id: c.clan_badge_id,
    unlocked_clan_badge_infos: c.unlocked_clan_badge_infos,
    entry_cs_rank: c.entry_cs_rank
  };
}

/**
 * Convert one relational `clans` row into the exact proto.ClanInfo shape.
 * This is the canonical response builder for every clan-info endpoint.
 * `getClanById()` returns `meta` as JSONB, so all optional 1.69.1 fields must
 * be copied from there instead of relying on account.state.
 */
function fromRepoRow(row) {
  if (!row) return null;
  const meta = row.meta && typeof row.meta === 'object' ? row.meta : {};
  const createdRaw = num(row.created_at);
  const created = createdRaw > 100000000000 ? Math.floor(createdRaw / 1000) : createdRaw;
  return {
    clan_id: num(row.clan_id),
    clan_name: String(row.name || ''),
    create_at: created,
    captain_id: num(row.owner_id),
    clan_level: num(meta.clan_level ?? meta.level, 1),
    capacity: num(meta.capacity, 60),
    member_num: num(row.member_num, 0),
    entry_level: num(meta.entry_level, 0),
    entry_type: num(meta.entry_type ?? meta.clan_entry_type, 0),
    clan_logo: String(meta.clan_logo ?? meta.logo ?? ''),
    announcement: String(meta.announcement ?? ''),
    slogan: String(meta.slogan ?? ''),
    region: String(meta.region || process.env.SERVER_REGION || 'ME'),
    misc: String(meta.misc ?? JSON.stringify({ extended_times: Number(meta.extended_times ?? 0) })),
    vice_captains: String(meta.vice_captains ?? '[]'),
    honor_point: num(meta.honor_point, 0),
    race_point: num(meta.race_point, 0),
    last_gain_rp_at: num(meta.last_gain_rp_at, 0),
    claim_rp_award_at: num(meta.claim_rp_award_at, 0),
    area_id: num(meta.area_id, 0),
    play_style: num(meta.play_style, 0),
    entry_rank: num(meta.entry_rank, 0),
    deputy_captain: num(meta.deputy_captain, 0),
    clan_arms: num(meta.clan_arms, 0),
    clan_badge_id: num(meta.clan_badge_id, 1),
    unlocked_clan_badge_infos: Array.isArray(meta.unlocked_clan_badge_infos) ? meta.unlocked_clan_badge_infos : [],
    entry_cs_rank: num(meta.entry_cs_rank, 0)
  };
}

function toBasicFromInfo(info) {
  if (!info) return null;
  return {
    clan_id: num(info.clan_id),
    clan_name: String(info.clan_name || ''),
    captain_id: num(info.captain_id),
    clan_level: num(info.clan_level, 1),
    capacity: num(info.capacity, 60),
    member_num: num(info.member_num, 0),
    honor_point: num(info.honor_point, 0)
  };
}

module.exports = { num, clanIdOf, membersOf, normalize, toInfo, fromRepoRow, toBasicFromInfo };
