/**
 * Purchase  (CSPurchaseReq -> CSPurchaseRes)
 *
 * Ported from ported_3.js (handlePurchase). reference: purchase @ htpp.py:3968 —
 * grants the purchased item(s) for free and echoes back the (effectively
 * unlimited) wallet. We mirror that: append the item to the backpack and report
 * a no-cost transaction.
 */

'use strict';

const { requireAccount, nowSecs } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handlePurchase(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const itemId = Number((reqObj && (reqObj.store_item_id || reqObj.item_id)) || 0);
  const cnt = Number((reqObj && reqObj.cnt) || 1);
  const priceType = Number((reqObj && reqObj.price_type) || 1); // 1 = Coins/Gold, 2 = Gems/Diamonds
  const itemCost = Number((reqObj && reqObj.price) || 0) * cnt;

  // Validate balance
  if (priceType === 1 && (account.coins || 0) < itemCost) {
    ctx.logger.warn(`[Purchase] uid=${account.uid} Insufficient coins: have ${account.coins}, need ${itemCost}`);
    return { data: { trans_id: 0, coins_delta: 0, gems_delta: 0 }, coins: account.coins || 0, gems: account.gems || 0 };
  }
  if (priceType === 2 && (account.gems || 0) < itemCost) {
    ctx.logger.warn(`[Purchase] uid=${account.uid} Insufficient gems: have ${account.gems}, need ${itemCost}`);
    return { data: { trans_id: 0, coins_delta: 0, gems_delta: 0 }, coins: account.coins || 0, gems: account.gems || 0 };
  }

  // Deduct currency
  if (priceType === 1 && itemCost > 0) {
    account.coins = Math.max(0, (account.coins || 0) - itemCost);
    if (account.wallet) account.wallet.coins = account.coins;
  }
  if (priceType === 2 && itemCost > 0) {
    account.gems = Math.max(0, (account.gems || 0) - itemCost);
    if (account.wallet) account.wallet.gems = account.gems;
  }

  // Grant item
  if (itemId) {
    if (!account.backpack) account.backpack = { items: [] };
    if (!Array.isArray(account.backpack.items)) account.backpack.items = [];
    const existing = account.backpack.items.find((i) => i && Number(i.id) === itemId);
    if (existing) {
      existing.cnt = (existing.cnt || 0) + cnt;
    } else {
      account.backpack.items.push({
        id: itemId,
        cnt,
        item_status: 1,
        expire_time: 0,
        left_expire_time: 0,
        left_use_times: -1,
        history_owned_cnt: cnt
      });
    }
  }

  await getRepo().save(account);
  ctx.logger.info(`[Purchase] uid=${account.uid} item=${itemId} cnt=${cnt} cost=${itemCost} priceType=${priceType}`);

  return {
    data: {
      trans_id: nowSecs(),
      add_item_list: itemId ? [{ id: itemId, cnt }] : [],
      del_item_list: [],
      coins_delta: priceType === 1 ? -itemCost : 0,
      gems_delta: priceType === 2 ? -itemCost : 0
    },
    coins: account.coins || 0,
    gems: account.gems || 0
  };
}

module.exports = {
  endpoint: 'Purchase',
  reqType: 'CSPurchaseReq',
  resType: 'CSPurchaseRes',
  handler: handlePurchase
};
