/**
 * Purchase (CSPurchaseReq -> CSPurchaseRes)
 *
 * 1.69.1 wallet sync:
 *   CSPurchaseRes.data is ExchangeChangeData.
 *   The client uses gems_delta for the immediate wallet change and the
 *   top-level gems field as the resulting balance.  Keep both populated.
 */
'use strict';

const path = require('path');
const { requireAccount, nowSecs } = require('./_shared');

const SHOP = require(path.join(__dirname, '..', '..', 'config', 'shop.json'));
const SHOP_ITEMS = Array.isArray(SHOP.items) ? SHOP.items : [];
const SHOP_BY_STORE_ID = new Map(
  SHOP_ITEMS
    .map((x) => [Number(x.store_id), x])
    .filter(([id]) => Number.isSafeInteger(id) && id > 0)
);
const SHOP_BY_ITEM_ID = new Map(
  SHOP_ITEMS
    .map((x) => [Number(x.item_id), x])
    .filter(([id]) => Number.isSafeInteger(id) && id > 0)
);

// Room cards use the dedicated COW.ItemType_RoomCard enum (6).
// ItemSubType has no room-card value in this protocol build, so keep subtype 0.
function itemWireMetadata(itemId) {
  const id = Number(itemId);
  return id >= 600000001 && id <= 600000099
    ? { item_type: 6, item_sub_type: 0 }
    : {};
}

function getWalletGems(account) {
  const direct = Number(account.gems);
  if (Number.isFinite(direct)) return Math.max(0, direct);
  const nested = Number(account.wallet && account.wallet.gems);
  return Number.isFinite(nested) ? Math.max(0, nested) : 0;
}

function syncWallet(account) {
  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.gems = Number(account.gems || 0);
  account.wallet.coins = Number(account.coins || 0);
}

function addOwnedItem(account, itemId, amount) {
  if (!account.backpack || typeof account.backpack !== 'object') {
    account.backpack = { items: [] };
  }
  if (!Array.isArray(account.backpack.items)) account.backpack.items = [];

  let item = account.backpack.items.find((x) => Number(x && x.id) === itemId);
  if (!item) {
    item = {
      id: itemId,
      cnt: 0,
      expire_time: 0,
      left_use_times: -1,
      history_owned_cnt: 0,
      left_expire_time: 0,
      item_status: 1,
      ...itemWireMetadata(itemId),
      ownership_source: 'shop'
    };
    account.backpack.items.push(item);
  }

  item.cnt = Math.max(0, Number(item.cnt || 0)) + amount;
  item.history_owned_cnt = Math.max(0, Number(item.history_owned_cnt || 0)) + amount;
  Object.assign(item, itemWireMetadata(itemId));
  item.ownership_source = 'shop';
  return item;
}

function changeData(transId, addItemList, gemsDelta, reason, subReason) {
  return {
    trans_id: Number(transId) || nowSecs(),
    add_item_list: addItemList || [],
    del_item_list: [],
    coins_delta: 0,
    gems_delta: Number(gemsDelta) || 0,
    gop_gems_delta: 0,
    reason: Number(reason) || 0,
    sub_reason: Number(subReason) || 0,
    exchangeAward: [],
    check_bundle: false
  };
}

function handlePurchase(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const requestedStoreItemId = Number(reqObj && reqObj.store_item_id || 0);
  const requestedCnt = Number(reqObj && reqObj.cnt || 1);
  const cnt = Number.isSafeInteger(requestedCnt) && requestedCnt > 0 && requestedCnt <= 100
    ? requestedCnt
    : 1;

  // 1.69.1 sends store_item_id as the SHOP store_id.
  const shopItem =
    SHOP_BY_STORE_ID.get(requestedStoreItemId) ||
    SHOP_BY_ITEM_ID.get(requestedStoreItemId);

  const currentGems = getWalletGems(account);
  const requestTransId = Number(reqObj && reqObj.trans_id) || nowSecs();

  if (!shopItem) {
    ctx.logger.warn(`[shop] Purchase rejected: store_item_id=${requestedStoreItemId} is not in shop`);
    return {
      data: changeData(requestTransId, [], 0, 2, requestedStoreItemId),
      coins: Number(account.coins || 0),
      gems: currentGems
    };
  }

  const purchasedItemId = Number(shopItem.item_id || 0);
  const storeId = Number(shopItem.store_id || requestedStoreItemId);
  const unitPrice = Math.max(0, Number(shopItem.gems_price || 0));
  const bundleAmount = Math.max(1, Number(shopItem.item_amount || 1));
  const amount = cnt * bundleAmount;
  const totalPrice = unitPrice * cnt;

  if (totalPrice > currentGems) {
    ctx.logger.warn(
      `[shop] Purchase rejected: uid=${account.uid} store_id=${storeId} ` +
      `price=${totalPrice} gems=${currentGems}`
    );
    return {
      data: changeData(requestTransId, [], 0, 2, storeId),
      coins: Number(account.coins || 0),
      gems: currentGems
    };
  }

  // Persist both headline and nested wallet balances before constructing the response.
  account.gems = currentGems - totalPrice;
  syncWallet(account);
  addOwnedItem(account, purchasedItemId, amount);
  ctx.savePlayer();

  const gemsAfter = Number(account.gems || 0);
  const gemsDelta = -totalPrice;

  ctx.logger.info(
    `[shop] Purchase uid=${account.uid} store_id=${storeId} item=${purchasedItemId} ` +
    `cnt=${amount} unit_price=${unitPrice} total=${totalPrice} ` +
    `gems=${currentGems}->${gemsAfter} delta=${gemsDelta}`
  );

  // IMPORTANT for the 1.69.1 client:
  //   data.gems_delta = the immediate currency change
  //   gems           = the resulting absolute balance
  //   data.reason    = PURCHASE (2)
  return {
    data: changeData(
      requestTransId,
      [{
        id: purchasedItemId,
        cnt: amount,
        expire_time: 0,
        left_use_times: -1,
        history_owned_cnt: amount,
        left_expire_time: 0,
        item_status: 1,
        ...itemWireMetadata(purchasedItemId)
      }],
      gemsDelta,
      2, // TransReason_PURCHASE
      storeId
    ),
    coins: Number(account.coins || 0),
    gems: gemsAfter
  };
}

module.exports = {
  endpoint: 'Purchase',
  reqType: 'CSPurchaseReq',
  resType: 'CSPurchaseRes',
  handler: handlePurchase
};
