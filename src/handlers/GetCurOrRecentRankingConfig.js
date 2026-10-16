'use strict';

const { seasonInfo, rankAwards } = require('./_brRanking');

function handler(reqObj, ctx) {
  const info = seasonInfo();
  const awards = rankAwards();
  ctx.logger.info(`[BRRank] GetCurOrRecentRankingConfig season=${info.id} map=${info.map_id}`);
  return {
    season_info: info,
    awards,
    top_awards_with_level: awards
  };
}

module.exports = {
  endpoint: 'GetCurOrRecentRankingConfig',
  reqType: 'Empty',
  resType: 'CSGetCurrentOrRecentRankingSeasonConfigRes',
  handler
};
