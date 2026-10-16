/**
 * BuyChatItems (CSBuyChatItemsReq -> Empty)
 *
 * Protocol 1.69.1: the request contains only item_id (field 2) and the
 * endpoint returns Empty. The purchase is therefore persisted server-side;
 * there is no purchase response payload to echo back.
 *
 * Chat stickers are stored as ordinary owned inventory entries. The client
 * already knows the sticker price from its ChatItemDesc; this server fallback
 * uses 1,000 coins per sticker unless overridden by CHAT_ITEM_PRICE_COINS.
 */
'use strict';

const { requireAccount } = require('./_shared');

const DEFAULT_PRICE_COINS = 1000;
const PRICE = Math.max(0, Number(process.env.CHAT_ITEM_PRICE_COINS || DEFAULT_PRICE_COINS));

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const itemId = Number(reqObj && reqObj.item_id || 0);
  if (!Number.isSafeInteger(itemId) || itemId <= 0) {
    ctx.logger.warn(`[chat-shop] invalid item_id=${itemId} uid=${account.uid}`);
    return {};
  }

  const coins = Math.max(0, Number(account.coins || 0));
  if (coins < PRICE) {
    ctx.logger.warn(`[chat-shop] insufficient coins uid=${account.uid} item=${itemId} coins=${coins} price=${PRICE}`);
    return {};
  }

  if (!account.backpack || typeof account.backpack !== 'object') account.backpack = { items: [] };
  if (!Array.isArray(account.backpack.items)) account.backpack.items = [];

  const existing = account.backpack.items.find((x) => Number(x && x.id) === itemId);
  if (existing) {
    existing.cnt = Math.max(0, Number(existing.cnt || 0)) + 1;
    existing.history_owned_cnt = Math.max(0, Number(existing.history_owned_cnt || 0)) + 1;
    existing.item_status = 1;
  } else {
    account.backpack.items.push({
      id: itemId,
      cnt: 1,
      expire_time: 0,
      left_use_times: -1,
      history_owned_cnt: 1,
      left_expire_time: 0,
      item_status: 1
    });
  }

  account.coins = coins - PRICE;
  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.coins = account.coins;
  account.wallet.gems = Number(account.gems || account.wallet.gems || 0);
  ctx.savePlayer();

  ctx.logger.info(`[chat-shop] BuyChatItems uid=${account.uid} item=${itemId} price=${PRICE} coins=${coins}->${account.coins}`);
  return {};
}

module.exports = {
  endpoint: 'BuyChatItems',
  reqType: 'CSBuyChatItemsReq',
  resType: 'Empty',
  handler
};
