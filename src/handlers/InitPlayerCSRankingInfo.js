'use strict';

const { requireAccount } = require('./_shared');
const { playerInfo } = require('./_boRanking');

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const out = playerInfo(account);
  if (ctx.savePlayer) ctx.savePlayer();
  ctx.logger.info(`[BORank] InitPlayerCSRankingInfo uid=${out.account_id} rank=${out.rank} star=${out.star}`);
  return out;
}

module.exports = {
  endpoint: 'InitPlayerCSRankingInfo',
  reqType: 'Empty',
  resType: 'CSPlayerCSRankingInfoRes',
  handler
};
