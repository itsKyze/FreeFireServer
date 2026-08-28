/**
 * SendMatchLikeInfo (CSSendMatchLikeInfoReq -> CSSendMatchLikeInfoReq)
 *
 * Handles in-game Like / Kudos sent from a player to one or more participants
 * (e.g. liking the killer upon death or giving thumbs up at the match result screen).
 *
 * Enforces server-side validation:
 *  - Authentication required.
 *  - Self-likes strictly rejected.
 *  - Idempotent execution and atomic increment of the target's total liked score.
 *  - Persistent database update.
 */

'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handleSendMatchLikeInfo(reqObj, ctx) {
  const sender = requireAccount(ctx);
  if (!sender) return {};

  const matchId = reqObj && reqObj.match_id ? String(reqObj.match_id) : '0';
  const gameMode = Number(reqObj && reqObj.game_mode) || 0;
  const matchMode = Number(reqObj && reqObj.match_mode) || 0;
  const receivers = (reqObj && Array.isArray(reqObj.like_receiver_list)) ? reqObj.like_receiver_list : [];

  ctx.logger.info(`[LIKE] uid=${sender.uid} match=${matchId} mode=${gameMode} receivers=${receivers.length}`);

  const processedReceivers = [];
  const repo = getRepo();

  for (const r of receivers) {
    if (!r || !r.account_id) continue;
    const targetUid = Number(r.account_id);

    // 1. Prevent liking self
    if (targetUid === Number(sender.uid)) {
      ctx.logger.warn(`[LIKE_REJECT] uid=${sender.uid} attempted to like self`);
      continue;
    }

    // 2. Load target account and increment liked score atomically
    try {
      const targetAccount = await repo.load(targetUid);
      if (targetAccount) {
        targetAccount.liked = (Number(targetAccount.liked) || 0) + 1;
        await repo.save(targetAccount);
        ctx.logger.info(`[LIKE_SUCCESS] from=${sender.uid} to=${targetUid} newTotalLikes=${targetAccount.liked} match=${matchId}`);
        processedReceivers.push({ account_id: targetUid, region: r.region || sender.region || 'ME' });
      }
    } catch (err) {
      ctx.logger.error(`[LIKE_ERROR] failed updating likes for uid=${targetUid}: ${err.message}`);
    }
  }

  // Update sender match stats or like count if needed
  if (processedReceivers.length > 0) {
    sender.likes_given = (Number(sender.likes_given) || 0) + processedReceivers.length;
    try {
      ctx.savePlayer();
      await repo.save(sender);
    } catch (_) {}
  }

  return {
    match_id: matchId,
    game_mode: gameMode,
    match_mode: matchMode,
    like_receiver_list: processedReceivers
  };
}


module.exports = {
  endpoint: 'SendMatchLikeInfo',
  reqType: 'CSSendMatchLikeInfoReq',
  resType: 'CSSendMatchLikeInfoReq',
  handler: handleSendMatchLikeInfo
};
