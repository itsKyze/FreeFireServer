'use strict';

const { getRepo } = require('../db/repo');
const { playerInfo } = require('./_boRanking');

async function handler(reqObj, ctx) {
  const accountId = Number(reqObj.account_id || 0);
  if (!accountId) return {};

  const account = await getRepo().getById(accountId);
  if (!account) return {};

  const out = playerInfo(account);
  ctx.logger.info(`[BORank] GetPlayerCSRankingInfoByAccountID requester=${ctx.account && ctx.account.uid || 0} target=${accountId} rank=${out.rank} star=${out.star}`);
  return out;
}

module.exports = {
  endpoint: 'GetPlayerCSRankingInfoByAccountID',
  reqType: 'CSGetPlayerCSRankingInfoByAccountIDReq',
  resType: 'CSPlayerCSRankingInfoRes',
  handler
};
