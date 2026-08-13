/**
 * FuzzySearchAccountByName  (py 3594)  -> AccountInfoBasicBundleRes
 *   reference: case-insensitive partial nickname search (limit 20), each match
 *   mapped to AccountInfoBasic.
 *
 * Ported verbatim from ported_8.js (handleFuzzySearchAccountByName). Registered
 * without explicit req/res types in the source, so both are null. The prepared
 * search statement is endpoint-specific and kept here.
 */

'use strict';

const { getRepo } = require('../db/repo');
const { requireAccount, accountToBasic, DEFAULT_REGION } = require('./_shared');

async function handleFuzzySearchAccountByName(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const query = (reqObj && reqObj.nickname ? String(reqObj.nickname) : '').trim();
  if (!query) return { infos: [] };

  const repo = getRepo();
  const accounts = [];

  // 1. Direct UID search if query is numeric
  if (/^\d+$/.test(query)) {
    const directAcc = await repo.getById(Number(query));
    if (directAcc) accounts.push(directAcc);
  }

  // 2. Nickname substring search
  const ids = await repo.searchByNickname(query);
  if (ids && ids.length > 0) {
    const matched = await repo.getByIds(ids);
    for (const acc of matched) {
      if (acc && !accounts.some((a) => a.uid === acc.uid)) {
        accounts.push(acc);
      }
    }
  }

  const infos = accounts.map((acc) => {
    const basic = accountToBasic(acc);
    basic.region = account.region || DEFAULT_REGION;
    return basic;
  });

  ctx.logger.info(`[FuzzySearch] Query="${query}" -> Matched ${infos.length} players`);
  return { infos };
}

module.exports = {
  endpoint: 'FuzzySearchAccountByName',
  reqType: 'CSFuzzySearchAccountByNameReq',
  resType: 'AccountInfoBasicBundleRes',
  handler: handleFuzzySearchAccountByName
};
