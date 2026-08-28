/**
 * GetCurOrRecentRankingConfig (-> CSGetCurrentOrRecentRankingSeasonConfigRes)
 *
 * Returns current BR Ranked Season configuration (Season 24) with valid
 * schedule, open map, rank tiers, and award structures.
 */

'use strict';

const desc = require('./_loginDescData');

function handleGetCurOrRecentRankingConfig(reqObj, ctx) {
  const rankingRes = desc.ranking_res || {};
  ctx.logger.info(`[rank] GetCurOrRecentRankingConfig season=${rankingRes.season_info && rankingRes.season_info.id}`);
  return {
    season_info: rankingRes.season_info || {
      id: 24,
      open_time: 1600000000,
      end_time: 1924991999,
      season_name: 'Season 24',
      starting_ranking_points: 1000,
      map_id: '1',
      season_award_id: 907104625,
      season_award_rank: 207,
      season_peak_award_id: 203046030,
      season_peak_award_rank: 219,
      heroic_mark_switch: true
    },
    awards: rankingRes.awards || [{ rank: 201 }],
    top_awards_with_level: rankingRes.top_awards_with_level || []
  };
}

module.exports = {
  endpoint: 'GetCurOrRecentRankingConfig',
  reqType: null,
  resType: 'CSGetCurrentOrRecentRankingSeasonConfigRes',
  handler: handleGetCurOrRecentRankingConfig
};
