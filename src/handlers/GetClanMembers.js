'use strict';

const { getRepo } = require('../db/repo');
const { requireAccount, accountToBasic } = require('./_shared');

function num(v, d = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

function stateObject(state) {
  if (!state) return {};
  if (typeof state === 'object') return state;
  try { return JSON.parse(state); } catch (_) { return {}; }
}

/**
 * 1.69.1 clan member list.
 *
 * Important details:
 *  - clans.owner_id is authoritative for the captain.
 *  - EClan.MemberType values are NONE=0, NORMAL=1, VICE=2, CAPTAIN=3,
 *    DEPUTY=4. The old implementation returned 1 for the captain, which
 *    made the client render him as an ordinary member and broke the captain
 *    badge/context menu.
 *  - AccountInfoBasic.role is a separate 0/1 captain flag.
 *  - Keep the member's selected_items/profile data in basic_info so the
 *    subsequent GetPlayerPersonalShow request has the same account identity.
 */
async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const clanId = num(req?.clan_id || account.clan_id || account.clan?.id);
  if (!clanId) return { member_list: [] };

  try {
    const repo = getRepo();
    const [rows, clan] = await Promise.all([
      repo.getClanMembersWithAccounts(clanId),
      repo.getClanById ? repo.getClanById(clanId) : null
    ]);

    const ownerId = num(clan?.owner_id || account.clan_captain_id || account.clan?.captain_id);

    const member_list = rows.map((r) => {
      const state = stateObject(r.state);
      const accountId = num(r.account_id);
      const dbRole = num(r.role, 0);
      const isCaptain = ownerId > 0 && accountId === ownerId;

      // DB role 2 is retained as deputy/vice metadata. The owner is always
      // promoted to the protocol's captain value regardless of stale DB role.
      let memberType = isCaptain ? 3 : (dbRole === 2 ? 2 : 1);

      const clanName = String(
        clan?.name || state.clan_name || state.clan?.name || ''
      );

      // Some accounts have the selected character in profile.profiles but an
      // older migration did not mirror it into selected_items.  The clan list
      // itself has no AvatarProfile field, so normalize both representations
      // here. This keeps the UID/profile data that the client uses for the
      // follow-up GetPlayerPersonalShow request consistent with the row.
      const selectedProfile = Array.isArray(state.profile?.profiles)
        ? (state.profile.profiles.find((p) => p && p.is_selected) || state.profile.profiles[0] || null)
        : null;
      const selectedItems = {
        ...(state.selected_items && typeof state.selected_items === 'object' ? state.selected_items : {})
      };
      if (selectedProfile) {
        if (!Number(selectedItems.avatar_id)) selectedItems.avatar_id = num(selectedProfile.avatar_id);
        if (!Number(selectedItems.skin_color)) selectedItems.skin_color = num(selectedProfile.skin_color);
        if (!Array.isArray(selectedItems.clothes) || !selectedItems.clothes.length) {
          selectedItems.clothes = Array.isArray(selectedProfile.clothes) ? selectedProfile.clothes : [];
        }
        if (!Number(selectedItems.banner_id)) selectedItems.banner_id = num(state.banner_id);
        if (!Number(selectedItems.head_pic)) selectedItems.head_pic = num(state.head_pic);
      }

      const basic = accountToBasic({
        ...state,
        selected_items: selectedItems,
        uid: accountId,
        account_id: accountId,
        nickname: r.nickname || state.nickname || '',
        region: r.region || state.region || process.env.SERVER_REGION || 'ME',
        level: num(r.level || state.level, 1),
        clan_name: clanName,
        clan: {
          ...(state.clan && typeof state.clan === 'object' ? state.clan : {}),
          name: clanName,
          role: isCaptain ? 'captain' : 'member'
        },
        role: isCaptain ? 1 : 0
      });

      // Complete 1.69.1 AccountInfoBasic fields used by the clan screen.
      basic.role = isCaptain ? 1 : 0;
      basic.championship_team_name = String(state.championship_team_name ?? '');
      basic.championship_team_member_num = num(state.championship_team_member_num);
      basic.championship_team_id = num(state.championship_team_id);
      basic.cs_rank = num(state.cs_rank ?? state.cs_ranking?.rank);
      basic.cs_ranking_points = num(state.cs_ranking_points ?? state.cs_ranking?.points);
      basic.weapon_skin_shows = Array.isArray(state.weapon_skin_shows)
        ? state.weapon_skin_shows.map(Number).filter(Number.isFinite)
        : (Array.isArray(state.selected_items?.shows)
          ? state.selected_items.shows.map(Number).filter(Number.isFinite)
          : []);
      basic.pin_id = num(state.pin_id);
      basic.is_cs_ranking_ban = !!state.is_cs_ranking_ban;
      basic.max_rank = num(state.max_rank);
      basic.cs_max_rank = num(state.cs_max_rank);
      basic.max_ranking_points = num(state.max_ranking_points);
      basic.game_bag_show = num(state.game_bag_show ?? state.selected_items?.game_bag_show);
      basic.peak_rank_pos = num(state.peak_rank_pos);
      basic.cs_peak_rank_pos = num(state.cs_peak_rank_pos);
      basic.account_prefers = state.account_prefers && typeof state.account_prefers === 'object'
        ? state.account_prefers
        : { hide_my_lobby: false, pregame_show_choices: [] };
      basic.periodic_ranking_points = num(state.periodic_ranking_points);
      basic.periodic_rank = num(state.periodic_rank);

      return {
        basic_info: basic,
        clan_id: clanId,
        member_type: memberType,
        join_at: num(r.joined_at),
        region: String(r.region || state.region || process.env.SERVER_REGION || 'ME'),
        honor_point: num(state.honor_point),
        race_point: num(state.race_point),
        last_gain_rp_at: num(state.last_gain_rp_at)
      };
    });

    ctx.logger.info(
      `[GetClanMembers] clan=${clanId} rows=${member_list.length} captain=${ownerId}`
    );
    return { member_list };
  } catch (e) {
    ctx.logger.warn(`[GetClanMembers] clan=${clanId} failed: ${e.message}`);
    return { member_list: [] };
  }
}

module.exports = {
  endpoint: 'GetClanMembers',
  reqType: 'ClanIDReq',
  resType: 'ClanMemberListWithAccountInfo',
  handler
};
