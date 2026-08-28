/**
 * SetAntiAddictionAgeState (CSSetAntiAddictionAgeStateReq -> CSSetAntiAddictionAgeStateReq)
 *
 * Sets and acknowledges the player's age state (always confirmed as ADULT 3).
 */

'use strict';

const { requireAccount } = require('./_shared');

function handleSetAntiAddictionAgeState(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (account) {
    account.age_state = 3; // AgeState_ADULT
    ctx.savePlayer();
  }
  ctx.logger.info(`[antiaddiction] SetAntiAddictionAgeState uid=${account ? account.uid : 0} -> AgeState_ADULT`);
  return {
    age_state: 3,
    country_code: (reqObj && reqObj.country_code) || 'US'
  };
}

module.exports = {
  endpoint: 'SetAntiAddictionAgeState',
  reqType: 'CSSetAntiAddictionAgeStateReq',
  resType: 'CSSetAntiAddictionAgeStateReq',
  handler: handleSetAntiAddictionAgeState
};
