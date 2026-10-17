/**
 * GetRecommendedFriend
 * Returns a list of recommended players based on rank and region.
 */

'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');
const { accountToPresence } = require('./_shared');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const now = Math.floor(Date.now() / 1000);
  
  // --- Recommendation settings ---
  const RECOMMENDATION_LIMIT = 20;
  const RANK_TOLERANCE = 5;
  
  try {
    const myRank = account.rank || 1;
    const myRegion = account.region || 'DEFAULT';
    
    const candidates = await getRepo().getRecommendedFriends({
      currentUid: account.uid,
      minRank: Math.max(1, myRank - RANK_TOLERANCE),
      maxRank: myRank + RANK_TOLERANCE,
      region: myRegion,
      limit: RECOMMENDATION_LIMIT * 2
    });

    if (!candidates || candidates.length === 0) {
      ctx.logger.warn(`[GetRecommendedFriend] No candidates found for uid=${account.uid}`);
      return { rand_friend_list: [], common_friend_list: [] };
    }

    // Filter out self and existing friends
    const selfId = Number(account.uid);
    const friendIds = new Set((await getRepo().getFriendIds(selfId)).map(Number));

    let recommended = candidates.filter(acc => {
      const id = Number(acc.uid || acc.account_id);
      if (!id || id === selfId) return false;
      if (friendIds.has(id)) return false;
      return true;
    });

    // Slice to limit
    recommended = recommended.slice(0, RECOMMENDATION_LIMIT);

    // 4. Format response (convert to presence format, as in GetFriend)
    const result = recommended.map((acc) => {
      return accountToPresence(acc, now);
    });

    ctx.logger.info(`[GetRecommendedFriend] uid=${account.uid} -> ${result.length} recommendations`);
    // CSGetRecommendedFriendRes fields are rand_friend_list and
    // common_friend_list. `recommended_friends` is not a proto field and was
    // therefore silently discarded by protobufjs.
    return { rand_friend_list: result, common_friend_list: [] };

  } catch (err) {
    ctx.logger.error(`[GetRecommendedFriend] Error for uid=${account.uid}: ${err.message}`);
    return { rand_friend_list: [], common_friend_list: [] };
  }
}

module.exports = {
  endpoint: 'GetRecommendedFriend',
  reqType: null,
  resType: null, // Response type will be inferred from endpoint_map.json or resolved automatically
  handler
};
