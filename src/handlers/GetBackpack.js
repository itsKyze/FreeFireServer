/**
 * GetBackpack (CSGetBackpackReq -> CSGetBackpackRes)
 *
 * The old implementation returned the entire 29k-item catalogue as the
 * player's inventory. The server encoded it quickly (~140ms) but the mobile
 * client then had to allocate/decode/process ~29k Item messages and could sit
 * on the loading spinner indefinitely. A backpack response should contain the
 * player's owned items; the catalogue remains in config/items.json for shops
 * and other catalogue endpoints.
 */
'use strict';

const path = require('path');
const { requireAccount, selectedProfile, buildSelectedItems } = require('./_shared');
const GLOBAL_ITEMS = require(path.join(__dirname, '..', '..', 'config', 'items.json')).items;
const { ensurePetFood, PET_FOOD_ID, PET_FOOD_COUNT } = require('./_pet');

const DEFAULT_EP_BADGE_ID = 1001000044;
const MEDAL_IDS = new Set([1001000044, 1001000047]);
const MEDAL_MAX_ID = 1001000099;
const FULL_CATALOG = process.env.BACKPACK_FULL_CATALOG !== '0';

// Pre-index the catalogue once. It is never copied on a normal backpack open.
const GLOBAL_BY_ID = new Map();
for (const item of GLOBAL_ITEMS) {
  const id = Number(item && item.id);
  if (Number.isSafeInteger(id) && id > 0) GLOBAL_BY_ID.set(id, item);
}

function isExtraMedal(id) {
  return MEDAL_IDS.has(id) || (id >= 1001000049 && id <= 1001000099);
}

// Decorative Vault -> Others clutter (Crates/Boxes 400-499xxxxxx,
// Bundles/Choice Packs 700-799xxxxxx, Vouchers/Event Tokens 800-849xxxxxx)
// slows down client inventory decoding without adding usable gear.
function isVaultClutter(id) {
  return (id >= 400000000 && id <= 499999999) ||
         (id >= 700000000 && id <= 799999999) ||
         (id >= 800000000 && id <= 849999999);
}

function normalizeOwnedItem(item) {
  const id = Number(item && item.id);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  if (isExtraMedal(id)) return null;
  const base = GLOBAL_BY_ID.get(id) || {};
  return {
    id,
    cnt: Math.max(0, Number(item.cnt != null ? item.cnt : base.cnt || 0)),
    expire_time: Number(item.expire_time || base.expire_time || 0),
    left_use_times: Number(item.left_use_times != null ? item.left_use_times : (base.left_use_times != null ? base.left_use_times : -1)),
    history_owned_cnt: Math.max(0, Number(item.history_owned_cnt != null ? item.history_owned_cnt : base.history_owned_cnt || 0)),
    left_expire_time: Number(item.left_expire_time || base.left_expire_time || 0),
    item_status: Number(item.item_status != null ? item.item_status : (base.item_status || 1)),
    ...(id >= 600000001 && id <= 600000099 ? { item_type: 6, item_sub_type: 0 } : {})
  };
}

function sameSelectedProfile(account, prof) {
  const si = account.selected_items || {};
  const clothes = Array.isArray(prof.clothes) ? prof.clothes : [];
  return Number(si.avatar_id || 0) === Number(prof.avatar_id || 0) &&
    Number(si.skin_color || 0) === Number(prof.skin_color || 0) &&
    JSON.stringify(Array.isArray(si.clothes) ? si.clothes : []) === JSON.stringify(clothes);
}

function buildOwnedItems(account) {
  const out = [];
  const seen = new Set();
  const stored = account.backpack && Array.isArray(account.backpack.items)
    ? account.backpack.items
    : [];

  for (const raw of stored) {
    const item = normalizeOwnedItem(raw);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }

  // Ensure the currently selected cosmetics are represented in the owned list
  // even for older accounts whose backpack state was never hydrated.
  const prof = selectedProfile(account);
  const selected = []
    .concat(prof && Array.isArray(prof.clothes) ? prof.clothes : [])
    .concat(account.selected_items && Array.isArray(account.selected_items.shows) ? account.selected_items.shows : []);
  for (const rawId of selected) {
    const id = Number(rawId);
    if (!Number.isSafeInteger(id) || id <= 0 || seen.has(id) || isExtraMedal(id)) continue;
    const item = normalizeOwnedItem({ id, cnt: 1, history_owned_cnt: 1, item_status: 1 });
    if (item) { seen.add(id); out.push(item); }
  }

  return out;
}

function buildFullCatalog(account) {
  const customMap = new Map();
  if (account && account.backpack && Array.isArray(account.backpack.items)) {
    for (const it of account.backpack.items) {
      if (it && it.id) customMap.set(Number(it.id), it);
    }
  }

  const result = [];
  const seen = new Set();

  for (const item of GLOBAL_ITEMS) {
    const id = Number(item && item.id);
    if (!Number.isSafeInteger(id) || id <= 0 || id === DEFAULT_EP_BADGE_ID || id === PET_FOOD_ID || isExtraMedal(id) || isVaultClutter(id)) {
      continue;
    }
    seen.add(id);
    if (customMap.has(id)) {
      result.push({ ...item, ...customMap.get(id) });
    } else {
      result.push({ ...item });
    }
  }

  if (account && account.backpack && Array.isArray(account.backpack.items)) {
    for (const it of account.backpack.items) {
      const id = Number(it && it.id);
      if (id && !seen.has(id) && id !== DEFAULT_EP_BADGE_ID && id !== PET_FOOD_ID && !isExtraMedal(id)) {
        seen.add(id);
        result.push({ ...it });
      }
    }
  }

  return result;
}

function handleGetBackpack(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const prof = selectedProfile(account);
  if (prof && !sameSelectedProfile(account, prof)) {
    account.selected_items = account.selected_items || {};
    account.selected_items.avatar_id = Number(prof.avatar_id || 0);
    account.selected_items.skin_color = Number(prof.skin_color || 0);
    account.selected_items.clothes = Array.isArray(prof.clothes) ? prof.clothes.slice() : [];
    ctx.savePlayer();
  }

  const wallet = account.wallet || {
    coins: Number(account.coins || 0),
    gems: Number(account.gems || 0)
  };

  ensurePetFood(account);

  let items = FULL_CATALOG ? buildFullCatalog(account) : buildOwnedItems(account);

  // Pet food
  const petFood = {
    id: PET_FOOD_ID,
    cnt: PET_FOOD_COUNT,
    expire_time: 0,
    left_use_times: -1,
    history_owned_cnt: PET_FOOD_COUNT,
    item_status: 1
  };
  const petFoodIdx = items.findIndex((x) => Number(x.id) === PET_FOOD_ID);
  if (petFoodIdx >= 0) {
    items[petFoodIdx] = petFood;
  } else {
    items.push(petFood);
  }

  // Boost items (megaphones, room cards)
  const boostItems = [1001000001, 1001000002, 1001000003, 907000010, 70000001, 70000002];
  for (const mId of boostItems) {
    const found = items.find((it) => Number(it.id) === mId);
    if (found) {
      found.cnt = 999;
      found.history_owned_cnt = 999;
      found.item_status = 1;
    } else {
      items.push({
        id: mId,
        cnt: 999,
        expire_time: 0,
        left_use_times: -1,
        history_owned_cnt: 999,
        item_status: 1
      });
    }
  }

  const { ensureCurrentBadge } = require('../ep/badges');
  const badgeState = ensureCurrentBadge(account);
  const epBadgeId = DEFAULT_EP_BADGE_ID;
  const epBadgeCount = badgeState.currentCount;
  if (epBadgeCount > 0) {
    items.push({
      id: epBadgeId,
      cnt: epBadgeCount,
      expire_time: 0,
      left_use_times: -1,
      history_owned_cnt: epBadgeCount,
      item_status: 1
    });
  }

  ctx.logger.info(`[backpack] GetBackpack uid=${account.uid} mode=${FULL_CATALOG ? 'catalog' : 'owned'} items=${items.length} epBadge=${epBadgeCount}`);

  return {
    wallet: {
      coins: Number(wallet.coins || 0),
      gems: Number(wallet.gems || 0)
    },
    selected_items: buildSelectedItems(account),
    items
  };
}

module.exports = {
  endpoint: 'GetBackpack',
  reqType: 'CSGetBackpackReq',
  resType: 'CSGetBackpackRes',
  handler: handleGetBackpack
};
