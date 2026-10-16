/**
 * RoleDebrisPurchase (CSRoleDebrisPurchaseReq -> CSRoleDebrisPurchaseRes)
 *
 * Free Fire 1.69.1 avatar/character debris shop.
 *
 * The catalogue is the same one advertised by LoginGetDesc:
 *   debris_id 800000050 -> 10 fragments per purchase
 *   100 coins OR 2 gems per purchase
 *
 * The client sends both purchase_count/cnt and price.  Price is NOT trusted
 * from the client; the server uses the configured catalogue below.
 */
'use strict';

const { requireAccount, nowSecs } = require('./_shared');

const ROLE_DEBRIS = Object.freeze({
  800000050: Object.freeze({
    purchase_count: 10,
    coins_price: 100,
    gems_price: 2
  })
});

function n(v, d = 0) {
  const x = Number(v);
  return Number.isFinite(x) ? x : d;
}

function positiveInt(v, fallback = 1, max = 100) {
  const x = Math.floor(n(v, fallback));
  return x >= 1 && x <= max ? x : fallback;
}

function ensureInventory(account) {
  if (!account.backpack || typeof account.backpack !== 'object') {
    account.backpack = { items: [] };
  }
  if (!Array.isArray(account.backpack.items)) account.backpack.items = [];
  return account.backpack.items;
}

function addItem(account, itemId, amount) {
  const items = ensureInventory(account);
  let item = items.find((x) => Number(x && x.id) === itemId);

  if (!item) {
    item = {
      id: itemId,
      cnt: 0,
      expire_time: 0,
      left_use_times: -1,
      history_owned_cnt: 0,
      left_expire_time: 0,
      item_status: 1
    };
    items.push(item);
  }

  item.cnt = Math.max(0, n(item.cnt)) + amount;
  item.history_owned_cnt = Math.max(0, n(item.history_owned_cnt)) + amount;
  item.item_status = 1;
  return item;
}

function changeData(transId, itemId, amount, gemsDelta, coinsDelta, subReason) {
  return {
    trans_id: transId,
    add_item_list: amount > 0 ? [{
      id: itemId,
      cnt: amount,
      expire_time: 0,
      left_use_times: -1,
      history_owned_cnt: amount,
      left_expire_time: 0,
      item_status: 1
    }] : [],
    del_item_list: [],
    coins_delta: coinsDelta,
    gems_delta: gemsDelta,
    gop_gems_delta: 0,
    reason: 91, // TransReason_ROLE_DEBRIS_PURCHASE
    sub_reason: subReason || 0,
    exchangeAward: [],
    check_bundle: false
  };
}

function reject(account, ctx, transId, reason) {
  ctx.ret = 1;
  ctx.logger.warn(`[RoleDebrisPurchase] rejected uid=${account.uid}: ${reason}`);
  return {
    data: changeData(transId, 0, 0, 0, 0, 0)
  };
}

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const req = reqObj || {};
  const debrisId = n(req.debris_id);
  const desc = ROLE_DEBRIS[debrisId];
  const transId = n(req.trans_id, nowSecs());

  if (!desc) {
    return reject(account, ctx, transId, `unknown debris_id=${debrisId}`);
  }

  // purchase_count is the number of fragments in one purchase. `cnt` is the
  // number of purchases/bundles. Older clients sometimes omit one of them.
  const bundles = positiveInt(req.cnt, 1, 100);
  const requestedCount = n(req.purchase_count);
  const fragmentsPerBundle = requestedCount > 0 ? desc.purchase_count : desc.purchase_count;
  const amount = fragmentsPerBundle * bundles;

  const currencyType = n(req.currency_type, 0);
  if (currencyType !== 1 && currencyType !== 2) {
    return reject(account, ctx, transId, `unsupported currency_type=${currencyType}`);
  }

  const unitPrice = currencyType === 2 ? desc.gems_price : desc.coins_price;
  const totalPrice = unitPrice * bundles;
  const coinsBefore = Math.max(0, n(account.coins));
  const gemsBefore = Math.max(0, n(account.gems));

  if (currencyType === 2) {
    if (gemsBefore < totalPrice) {
      return reject(account, ctx, transId, `not enough gems=${gemsBefore} price=${totalPrice}`);
    }
    account.gems = gemsBefore - totalPrice;
  } else {
    if (coinsBefore < totalPrice) {
      return reject(account, ctx, transId, `not enough coins=${coinsBefore} price=${totalPrice}`);
    }
    account.coins = coinsBefore - totalPrice;
  }

  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.coins = n(account.coins);
  account.wallet.gems = n(account.gems);

  addItem(account, debrisId, amount);
  ctx.savePlayer();

  const coinsDelta = currencyType === 1 ? -totalPrice : 0;
  const gemsDelta = currencyType === 2 ? -totalPrice : 0;

  ctx.logger.info(
    `[RoleDebrisPurchase] uid=${account.uid} debris=${debrisId} ` +
    `bundles=${bundles} fragments=${amount} currency=${currencyType} ` +
    `price=${totalPrice} coins=${coinsBefore}->${account.coins} ` +
    `gems=${gemsBefore}->${account.gems}`
  );

  return {
    data: changeData(transId, debrisId, amount, gemsDelta, coinsDelta, debrisId),
    // Keep absolute balances available to clients that refresh the wallet from
    // the purchase response path.
    coins: n(account.coins),
    gems: n(account.gems)
  };
}

module.exports = {
  endpoint: 'RoleDebrisPurchase',
  reqType: 'CSRoleDebrisPurchaseReq',
  resType: 'CSRoleDebrisPurchaseRes',
  handler
};
