/**
 * CSPlayerCSRankingInfoRes for the server's BO-RATING ladder.
 * Ordinary CS rank helpers remain available in utils/csrank.js; BO state is
 * persisted separately so BR/ordinary CS ranks cannot leak into this screen.
 */
'use strict';

const { requireAccount } = require('./_shared');
const { playerInfo, normalize } = require('./_boRanking');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const targetUid = Number((reqObj && reqObj.account_id) || account.uid);
  let source = account;
  if (targetUid !== Number(account.uid)) {
    const { getRepo } = require('../db/repo');
    source = await getRepo().getById(targetUid);
    if (!source) return {};
  }
  const state = normalize(source);
  if (source === account && ctx.savePlayer) ctx.savePlayer();
  const result = playerInfo(source);
  ctx.logger.info(`[BORank] GetPlayerCSRankingInfo uid=${targetUid} rank=${result.rank} star=${result.star} points=${state.ranking_points}`);
  return result;
}

module.exports = {
  endpoint: 'GetPlayerCSRankingInfo',
  reqType: 'CSPlayerRankingInfoReq',
  resType: 'CSPlayerCSRankingInfoRes',
  handler
};
