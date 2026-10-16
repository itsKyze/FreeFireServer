'use strict';

const { requireAccount } = require('./_shared');
const { getBus } = require('../bus/instance');
const { lookup } = require('../protocol/protos');
const { EProtocol } = require('../tcp/protocol');
const { EP_MISSION_REWARD_GEMS, ensureState, EP_MISSIONS } = require('../ep/missions');
const { addCurrentBadges } = require('../ep/badges');

const STATUS_CLAIMED = 2;
const EP_BADGE_REWARD = 10;

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const ids = Array.isArray(reqObj && reqObj.challenge_ids)
    ? reqObj.challenge_ids.map(Number).filter((x) => Number.isSafeInteger(x) && x > 0)
    : [];

  const state = ensureState(account);
  let reward = 0;
  let badgeReward = 0;
  for (const id of ids) {
    const item = state[id];
    if (!item || item.status === STATUS_CLAIMED) continue;
    if (Number(item.current || 0) < Number(item.target || 0)) continue;
    item.status = STATUS_CLAIMED;
    item.update_time = Math.floor(Date.now() / 1000);
    reward += EP_MISSION_REWARD_GEMS;
    badgeReward += EP_BADGE_REWARD;
  }

  if (reward > 0) {
    // Keep the existing EP badge counter and grant the requested 50,000 diamonds
    // for every claimed mission.
    addCurrentBadges(account, badgeReward);
    account.gems = Math.max(0, Number(account.gems || 0)) + reward;
    if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
    account.wallet.gems = account.gems;
    account.wallet.coins = Number(account.coins || account.wallet.coins || 0);
    ctx.savePlayer();

    // Update the wallet UI immediately for an online client.
    try {
      const bus = getBus();
      const T = lookup('tcp.InventoryWalletUpdateNtf');
      if (bus && T) {
        const content = Buffer.from(T.encode(T.fromObject({
          coins: Number(account.coins || 0),
          gems: Number(account.gems || 0)
        })).finish());
        await bus.publishPS('gw.push', 'GatewayPush', {
          target_account_id: Number(account.uid),
          protocol: EProtocol.INVENTORY,
          cmd: 2,
          content
        });
      }
    } catch (e) {
      ctx.logger.warn(`[EPClaimBadge] wallet realtime push failed: ${e.message}`);
    }
  }

  ctx.logger.info(`[EPClaimBadge] uid=${account.uid} challenges=${ids.join(',')} reward=${reward} total=${Number(account.ep_badge_count || 0)} badge44`);
  return {};
}

module.exports = {
  endpoint: 'EPClaimBadge',
  reqType: 'CSEPClaimBadgeReq',
  resType: 'CSEPClaimBadgeRes',
  handler
};
