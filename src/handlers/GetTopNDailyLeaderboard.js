/**
 * GetTopNDailyLeaderboard  (Empty -> AccountLeaderboardRes)
 *
 * Ported from ported_3.js (handleGetTopNDailyLeaderboard).
 * reference: handle_GetTopNDailyLeaderboard @ htpp.py:5924 (empty stub).
 * resType resolved best-effort to AccountLeaderboardRes. Empty board.
 */

'use strict';

'use strict';

const { requireAccount, accountToBasic, DEFAULT_REGION } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handleGetTopNDailyLeaderboard(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const region = account.region || DEFAULT_REGION;
  const topAccounts = await getRepo().getLeaderboard(region, 50, 0);

  const items = topAccounts.map((acc, index) => ({
    rank: index + 1,
    score: acc.ranking_points || (acc.level * 10),
    basic_info: accountToBasic(acc)
  }));

  return {
    items,
    leaderboard_size: items.length
  };
}

module.exports = {
  endpoint: 'GetTopNDailyLeaderboard',
  reqType: 'Empty',
  resType: 'AccountLeaderboardRes',
  handler: handleGetTopNDailyLeaderboard
};
