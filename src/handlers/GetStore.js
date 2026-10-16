/**
 * GetStore (CSGetStoreReq -> CSGetStoreRes)
 *
 * The shop catalogue is owned by config/shop.json. items.json is only the
 * source catalogue used to build/maintain shop.json; it is NOT player
 * ownership.
 */
'use strict';

const path = require('path');
const { requireAccount } = require('./_shared');

const SHOP = require(path.join(__dirname, '..', '..', 'config', 'shop.json'));
const SHOP_ITEMS = Array.isArray(SHOP.items) ? SHOP.items : [];

// 100100xxxx are Elite Pass/badge records, not normal shop products.
// They were being sent as StoreDesc entries (store_id 47 -> item 1001000047),
// which makes the 1.69.1 client resolve an unsupported item type and show
// "Не удалось определить тип вещи". Keep them in shop.json for catalogue
// bookkeeping, but never advertise them through GetStore.
function isInternalPassItem(item) {
  const id = Number(item && item.item_id);
  return id >= 1001000000 && id < 1001000200;
}

// The 1.70.x Mall client expects StoreDesc to carry the presentation
// metadata for each card. If image_url/real_image_url are empty, the client
// creates the card but keeps the preview in the loading state forever.
// Keep the catalogue itself in shop.json, but provide a deterministic image
// URL for every item. The FFItems repository uses the same item-id -> PNG
// convention and is only used as a presentation fallback; purchase logic is
// still completely local to shop.json.
const ITEM_IMAGE_BASE = 'https://core-aw.freefiremobile.com/common/';

function itemImageUrl(itemId) {
  const id = Number(itemId || 0);
  if (!Number.isSafeInteger(id) || id <= 0) return '';
  return `${ITEM_IMAGE_BASE}/${id}.png`;
}

function handleGetStore(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const store_items = SHOP_ITEMS.filter((item) => !isInternalPassItem(item)).map((item) => ({
    store_id: Number(item.store_id || 0),
    sort_id: Number(item.sort_id || item.store_id || 0),
    item_id: Number(item.item_id || 0),
    coins_price: Number(item.coins_price || 0),
    gems_price: Number(item.gems_price || 0),
    limited_purchase_times: Number(item.limited_purchase_times || 0),
    purchase_times: Number(item.purchase_times || 0),
    is_new: item.is_new !== false,
    // StoreDesc fields 18/21. These are what the Mall uses to load the
    // visual card/preview instead of waiting for an absent URL.
    image_url: String(item.image_url || itemImageUrl(item.item_id)),
    real_image_url: String(item.real_image_url || item.image_url || itemImageUrl(item.item_id)),
    // Preserve optional server-side overrides when present.
    type_override: String(item.type_override || ''),
    is_original_type_remain: item.is_original_type_remain !== false,
    is_recommended: item.is_recommended === true,
    is_vfx: item.is_vfx === true
  }));

  ctx.logger.info(`[shop] GetStore uid=${account.uid} items=${store_items.length}`);

  return { store_items };
}

module.exports = {
  endpoint: 'GetStore',
  reqType: 'CSGetStoreReq',
  resType: 'CSGetStoreRes',
  handler: handleGetStore
};
