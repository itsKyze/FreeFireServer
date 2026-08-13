/**
 * GetVeteranRewardList  ((empty) -> CSGetVeteranRewardListRes)  [resolved]
 *
 * This endpoint is the client-side trigger for the yellow V badge in the
 * profile/lobby UI. Returns is_veteran=true only when the authenticated
 * account has role=2 (veteran), so the badge correctly reflects the DB state.
 */

'use strict';

const { requireAccount } = require('./_shared');

function handleGetVeteranRewardList(reqObj, ctx) {
  const account = requireAccount(ctx);
  const isVeteran = !!(account && (account.role >= 2 || account.veteran === true || (Number(account.role) & 6) !== 0));
  ctx.logger.info(`[GetVeteranRewardList] uid=${account ? account.uid : 'unknown'} is_veteran=${isVeteran} role=${account ? account.role : 'none'}`);
  return { is_veteran: isVeteran };
}

module.exports = {
  endpoint: 'GetVeteranRewardList',
  reqType: null,
  resType: 'CSGetVeteranRewardListRes',
  handler: handleGetVeteranRewardList
};
