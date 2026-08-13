/**
 * GetVeteranRewardList  ((empty) -> CSGetVeteranRewardListRes)  [resolved]
 *
 * This endpoint is the client-side trigger for the yellow V badge in the
 * profile/lobby UI. The original stub returned a non-veteran response, which
 * prevents the V badge from rendering even when the account role is set.
 */

'use strict';

function handleGetVeteranRewardList(reqObj, ctx) {
  ctx.logger.info('[ported_7] GetVeteranRewardList -> veteran enabled');
  return { is_veteran: true };
}

module.exports = {
  endpoint: 'GetVeteranRewardList',
  reqType: null,
  resType: 'CSGetVeteranRewardListRes',
  handler: handleGetVeteranRewardList
};
