'use strict';

const { seasonInfo, rankAwards } = require('./_boRanking');

function handler(reqObj, ctx) {
  const info = seasonInfo();
  const awards = rankAwards();
  ctx.logger.info(`[BORank] GetCurOrRecentCSRankingConfig season=${info.id} ranks=21`);
  return {
    season_info: info,
    awards,
    top_awards_with_level: awards
  };
}

module.exports = {
  endpoint: 'GetCurOrRecentCSRankingConfig',
  reqType: 'Empty',
  resType: 'CSGetCurrentOrRecentCSRankingSeasonConfigRes',
  handler
};
