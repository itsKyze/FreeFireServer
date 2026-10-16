/**
 * [1.94.1] GetRankingSeasonInfo (CSGetRankingSeasonInfoReq -> CSGetRankingSeasonInfoRes) 0x18c
 * GetRankingSeasonInfo  (CSGetRankingSeasonInfoReq -> CSGetRankingSeasonInfoRes)
 *
 * Returns BR Ranking Season info.
 */

'use strict';

const { nowSecs } = require('./_shared');

function handleGetRankingSeasonInfo(reqObj, ctx) {
  const seasonId = (reqObj && reqObj.season_id) || 1;
  return {
    season_info: {
      id: seasonId,
      open_time: 1550000000,
      end_time: 1890000000,
      season_name: `Temporada ${seasonId}`,
      starting_ranking_points: 1000,
      map_id: '1',
      season_award_id: 0,
      season_award_rank: 0,
      season_award_url: '',
      season_bg_url: '',
      season_peak_award_id: 0,
      season_peak_award_rank: 0,
      heroic_mark_switch: true
    }
  };
}

module.exports = {
  endpoint: 'GetRankingSeasonInfo',
  reqType: 'CSGetRankingSeasonInfoReq',
  resType: 'CSGetRankingSeasonInfoRes',
  handler: handleGetRankingSeasonInfo
};
