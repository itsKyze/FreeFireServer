
'use strict';
const { getRepo } = require('../db/repo');
const { requireAccount } = require('./_shared');
const { ensureCurrentBadge, CURRENT_BADGE_ID } = require('../ep/badges');

function build(r, a, bo) {
  const si = a.selected_items || {};
  const p = a.profile && Array.isArray(a.profile.profiles)
    ? (a.profile.profiles.find((x) => x && x.is_selected) || a.profile.profiles[0]) : null;
  const rankedBO = Number(r.game_mode) === 15 && Number(r.match_mode) === 6;
  const state = bo || {};
  const rank = rankedBO ? Number(state.rank_after || a.bo_rank || 5) : Number(a.cs_rank || 0);
  const star = rankedBO ? Number(state.star_after || a.bo_star || 0) : 0;
  const points = rankedBO ? Number((rank - 5) * 5 + star) : Number(r.rank_points || 0);
  const delta = rankedBO ? Number(state.ranking_delta || (r.win ? 1 : 0)) : Number(r.rank_points || 0);
  return {
    income: {
      exp: Number(r.xp || 0), coins: Number(r.coins || 0),
      rank_points: delta,
      ranking_points_delta: delta,
      ranking_points_after: points,
      ranking_points_before: Math.max(0, points - delta),
      rank_before: rankedBO ? Number(state.rank_before || rank) : 0,
      rank_after: rankedBO ? rank : 0,
      is_rank: rankedBO,
      is_cs_rank: rankedBO,
      is_cs_rank_protect: false,
      level_before: Number(r.level_before || a.level || 1),
      level_after: Number(r.level_after || a.level || 1),
      exp_before: Number(r.exp_before || 0),
      exp_after: Number(r.exp_after || a.exp || 0),
      coins_before: Number(r.coins_before || 0),
      coins_after: Number(r.coins_after || a.coins || 0)
    },
    stats: {
      account_id: Number(r.account_id || a.uid), group_id: Number(r.group_id || 0),
      rank: r.win ? 1 : Number(r.rank || 2), kills: Number(r.kills || 0),
      deaths: Number(r.deaths || 0), damage: Number(r.damage || 0),
      ranking_points: rankedBO ? points : Number(r.rank_points || 0),
      match_mode: Number(r.match_mode || 1), group_mode: Number(r.group_mode || 1),
      game_mode: Number(r.game_mode || 15), map_id: Number(r.map_id || 1),
      player_count: Number(r.player_count || 1), real_player_count: Number(r.real_player_count || 1),
      level: Number(a.level || 1), avatar_id: Number((p && p.avatar_id) || si.avatar_id || 0),
      banner_id: Number(si.banner_id || 0), head_pic: Number(si.head_pic || 0),
      badge_id: CURRENT_BADGE_ID, badge_cnt: Number(a.ep_current_badge_count ?? a.ep_badge_count ?? 0),
      clothes_id: Array.isArray(p && p.clothes) ? p.clothes : [],
      clan_name: (a.clan && a.clan.name) || a.clan_name || '',
      show_rank: true, season_rank: rankedBO ? rank : Number(a.cs_rank || 0)
    }
  };
}

async function handler(req, ctx) {
  const a = requireAccount(ctx); if (!a) return { income: {}, stats: {} };
  const mid = String(req && req.match_id != null ? req.match_id : '');
  if (!mid || mid === '0') return { income: {}, stats: {} };
  try {
    const repo = getRepo();
    const r = await repo.getMatchStats(a.uid, mid);
    if (!r) return { income: {}, stats: {} };
    let bo = null;
    if (Number(r.game_mode) === 15 && Number(r.match_mode) === 6 && repo.getBORankingMatchStats) {
      bo = await repo.getBORankingMatchStats(a.uid, mid).catch(() => null);
    }
    return build(r, a, bo);
  } catch (e) {
    ctx.logger.warn(`[AccountMatchStats] ${e.message}`);
    return { income: {}, stats: {} };
  }
}

module.exports = { endpoint: 'AccountMatchStats', reqType: 'CSGetAccountMatchStatsReq', resType: 'CSGetAccountMatchStatsRes', handler };
