/**
 * GetCurOrRecentCSRankingConfig (-> CSGetCurrentOrRecentCSRankingSeasonConfigRes)
 *
 * Returns current CS Ranked Season configuration (Season 15) with open map,
 * schedules, rank tiers, and award structures.
 */

'use strict';

const desc = require('./_loginDescData');

function handleGetCurOrRecentCSRankingConfig(reqObj, ctx) {
  const csRankingRes = desc.cs_ranking_res || {};
  ctx.logger.info(`[csrank] GetCurOrRecentCSRankingConfig season=${csRankingRes.season_info && csRankingRes.season_info.id}`);
  return {
    season_info: csRankingRes.season_info || {
      id: 15,
      open_time: 1600000000,
      end_time: 1924991999,
      season_name: 'Season 15',
      map_id: '1',
      season_award_id: 907104624,
      season_award_rank: 209,
      season_peak_award_id: 203046029,
      season_peak_award_rank: 219,
      heroic_mark_switch: true
    },
    awards: csRankingRes.awards || [{ rank: 201 }],
    top_awards_with_level: csRankingRes.top_awards_with_level || []
  };
}

module.exports = {
  endpoint: 'GetCurOrRecentCSRankingConfig',
  reqType: null,
  resType: 'CSGetCurrentOrRecentCSRankingSeasonConfigRes',
  handler: handleGetCurOrRecentCSRankingConfig
};
