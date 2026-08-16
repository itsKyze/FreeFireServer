/**
 * GetPlayerCSRankingInfo / InitPlayerCSRankingInfo
 * (CSPlayerCSRankingInfoReq / Empty -> CSPlayerCSRankingInfoRes)
 *
 * Returns CS Ranked (Clash Squad Ranked) ranking info for the current player.
 * season_id 15 matches what GetLoginData sends in cs_rank_info.
 */

'use strict';

const { requireAccount } = require('./_shared');

const CS_RANKING_SEASON = 15;

function handleCSRankingInfo(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const rank = account.cs_rank || 21;
  const points = account.cs_ranking_points || 3200;
  ctx.logger.info(`[csrank] GetPlayerCSRankingInfo uid=${account.uid} rank=${rank} points=${points}`);
  return {
    account_id: account.uid,
    season_id: CS_RANKING_SEASON,
    rank,
    max_rank: rank,
    ranking_points: points,
    show_rank: true,
    star: 0,
    hang_ups: 0,
    is_hang_up_ban: false,
    star_protect_points: 0,
    games_played: 0,
    peak_rank_pos: account.cs_peak_rank_pos || 1,
    cs_ranking_bot_points: 0
    // last_season_info intentionally OMITTED — same reason as BR: the 1.70 client
    // pops a past-season dialog that can crash the game.
  };
}

module.exports = {
  endpoints: [
    {
      endpoint: 'GetPlayerCSRankingInfo',
      reqType: 'CSPlayerRankingInfoReq',
      resType: 'CSPlayerCSRankingInfoRes',
      handler: handleCSRankingInfo
    },
    {
      endpoint: 'InitPlayerCSRankingInfo',
      reqType: 'Empty',
      resType: 'CSPlayerCSRankingInfoRes',
      handler: handleCSRankingInfo
    }
  ]
};
