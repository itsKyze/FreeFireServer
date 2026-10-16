/**
 * [1.94.1] GetPlayerRankingSeasonStats (CSPlayerRankingSeasonStatsReq -> CSPlayerRankingSeasonStatsRes) 0xdc
 * GetPlayerRankingSeasonStats  (CSPlayerRankingSeasonStatsReq -> CSPlayerRankingSeasonStatsRes)
 *
 * Returns the player's Ranked Battle Royale season stats shown in the profile tab.
 */

'use strict';

const { requireAccount } = require('./_shared');

function handleGetPlayerRankingSeasonStats(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const cs = account.cs_stats || {};
  const gamesPlayed = cs.games_played || 0;
  const wins = cs.wins || 0;
  const kills = cs.kills || 0;
  const damage = cs.damage || 0;

  return {
    account_id: account.uid,
    season_id: 1,
    games_played: gamesPlayed,
    max_rank: account.rank || 1,
    max_ranking_points: account.ranking_points || 1000,
    wins: wins,
    top_10_percent_times: wins,
    top_50_percent_times: gamesPlayed,
    survival_time: cs.survival_time || 0,
    moving_distance: cs.distance_travelled || 0,
    kills: kills,
    damage: damage,
    one_game_most_kills: cs.highest_kills || 0,
    one_game_most_damage: cs.damage || 0,
    head_shot_kills: cs.headshots || 0,
    revivals: cs.revivals || 0
  };
}

module.exports = {
  endpoint: 'GetPlayerRankingSeasonStats',
  reqType: 'CSPlayerRankingSeasonStatsReq',
  resType: 'CSPlayerRankingSeasonStatsRes',
  handler: handleGetPlayerRankingSeasonStats
};
