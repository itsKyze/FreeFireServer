
'use strict';
const { getRepo } = require('../db/repo');
const { requireAccount } = require('./_shared');

function empty(id) {
  return { account_id: Number(id), games_played: 0, wins: 0, kills: 0,
    detailed_stats: { deaths: 0, top10_times: 0, top_n_times: 0, distance_travelled: 0,
      survival_time: 0, revives: 0, highest_kills: 0, damage: 0, road_kills: 0,
      headshots: 0, headshot_kills: 0, knock_down: 0, pick_ups: 0 } };
}

function copy(s) { return { ...s, detailed_stats: { ...s.detailed_stats } }; }

async function handler(req, ctx) {
  const account = requireAccount(ctx); if (!account) return {};
  const id = Number(req && req.account_id || account.uid);
  if (id !== Number(account.uid)) return { solo_stats: empty(account.uid), duo_stats: empty(account.uid), quad_stats: empty(account.uid) };
  try {
    const repo = getRepo();
    const rankedBO = Number(req && req.match_mode || 0) === 6;
    const table = rankedBO ? 'bo_rating_match_results' : 'match_results';
    const { rows } = await repo.pool.query(`
      SELECT COUNT(*)::int AS games,
             COALESCE(SUM(CASE WHEN win THEN 1 ELSE 0 END),0)::int AS wins,
             COALESCE(SUM(kills),0)::int AS kills,
             COALESCE(SUM(deaths),0)::int AS deaths,
             COALESCE(MAX(kills),0)::int AS highest_kills,
             COALESCE(SUM(damage),0)::int AS damage
        FROM ${table} WHERE account_id=$1`, [id]);
    const r = rows[0] || {};
    const s = empty(id);
    s.games_played = Number(r.games || 0); s.wins = Number(r.wins || 0); s.kills = Number(r.kills || 0);
    s.detailed_stats.deaths = Number(r.deaths || 0); s.detailed_stats.highest_kills = Number(r.highest_kills || 0);
    s.detailed_stats.damage = Number(r.damage || 0);
    ctx.logger.info(`[GetPlayerStats] uid=${id} rankedBO=${rankedBO} games=${s.games_played} wins=${s.wins} kills=${s.kills}`);
    return { solo_stats: copy(s), duo_stats: copy(s), quad_stats: copy(s) };
  } catch (e) {
    ctx.logger.error(`[GetPlayerStats] ${e.message}`);
    return { solo_stats: empty(id), duo_stats: empty(id), quad_stats: empty(id) };
  }
}
module.exports = { endpoint: 'GetPlayerStats', reqType: 'CSGetPlayerStatsReq', resType: 'CSGetPlayerStatsRes', handler };
