/**
 * GetDailyLeaderboardByAccountID  (AccountIDReq -> AccountLeaderboardRes)
 *
 * Ported verbatim from ported_3.js (handleGetDailyLeaderboardByAccountID).
 * reference: handle_GetDailyLeaderboardByAccountID @ htpp.py:5929 (empty stub).
 * resType resolved best-effort to AccountLeaderboardRes. Returns an empty board.
 */

'use strict';

'use strict';

const { requireAccount, accountToBasic, DEFAULT_REGION } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handleGetDailyLeaderboardByAccountID(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const targetUid = reqObj.account_id || account.uid;
  const region = account.region || DEFAULT_REGION;
  const topAccounts = await getRepo().getLeaderboard(region, 50, 0);

  let selfItem = null;
  const items = topAccounts.map((acc, index) => {
    const item = {
      rank: index + 1,
      score: acc.ranking_points || (acc.level * 10),
      basic_info: accountToBasic(acc)
    };
    if (acc.uid === targetUid) selfItem = item;
    return item;
  });

  if (!selfItem) {
    const targetAcc = (targetUid === account.uid) ? account : await getRepo().getById(targetUid);
    if (targetAcc) {
      selfItem = {
        rank: 999,
        score: targetAcc.ranking_points || (targetAcc.level * 10),
        basic_info: accountToBasic(targetAcc)
      };
    }
  }

  return {
    items,
    self: selfItem,
    leaderboard_size: items.length
  };
}

module.exports = {
  endpoint: 'GetDailyLeaderboardByAccountID',
  reqType: 'AccountIDReq',
  resType: 'AccountLeaderboardRes',
  handler: handleGetDailyLeaderboardByAccountID
};
