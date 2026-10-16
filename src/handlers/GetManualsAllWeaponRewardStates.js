'use strict';

// The protocol name is GetManualAllWeaponRewardStates (cmd 251), while some
// clients/builds call the HTTP endpoint with the plural "Manuals" spelling.
// Keep both names mapped to the same protobuf implementation.
const PERIODS = [1, 10, 30, 50, 100];

function buildRewards(account) {
  const stored = account && account.manual_weapon_rewards;
  if (Array.isArray(stored)) {
    return stored.map((r) => ({
      quantity_period: Number(r.quantity_period) || 0,
      state: Number(r.state) || 0
    })).filter((r) => r.quantity_period > 0);
  }
  return PERIODS.map((quantity_period) => ({ quantity_period, state: 0 }));
}

function handler(reqObj, ctx) {
  const rewards = buildRewards(ctx && ctx.account);
  if (ctx && ctx.logger) ctx.logger.info(`[GetManualsAllWeaponRewardStates] rewards=${rewards.length}`);
  return { weapon_rewards: rewards };
}

module.exports = {
  endpoints: [
    { endpoint: 'GetManualsAllWeaponRewardStates', reqType: null, resType: 'CSGetManualAllWeaponRewardStatesRes', handler },
    { endpoint: 'GetManualAllWeaponRewardStates', reqType: null, resType: 'CSGetManualAllWeaponRewardStatesRes', handler }
  ]
};
