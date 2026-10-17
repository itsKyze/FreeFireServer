'use strict';

/*
 * Canonical pet state for FF 1.69.1.
 *
 * IMPORTANT:
 * - This module never grants pets.
 * - Ownership comes from the player's persisted state (account.pets) or,
 *   when that field is absent, from persisted inventory (account.backpack.items).
 * - config/items.json is used only as the item catalog / ID source.
 * - The protobuf shape is the rich proto.PetInfo used by CSGetPetListRes.
 */

const fs = require('fs');
const path = require('path');

const ITEMS = require(path.join(__dirname, '..', '..', 'config', 'items.json')).items || [];
const PET_IDS_FILE = path.join(__dirname, '..', '..', 'config', 'pet_ids.txt');
const PET_FOOD_ID = 1307000001;
const PET_FOOD_COUNT = 9999;

// Server-unlocked pets requested for this 1.69.1 build.
const ALWAYS_UNLOCKED_PET_IDS = [
  1300000113, 1300000114, 1300000115, 1300000116,
  1300000117, 1300000118, 1300000119
];

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function arr(v) {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') {
    try {
      const x = JSON.parse(v);
      return Array.isArray(x) ? x : [];
    } catch (_) {}
  }
  return [];
}

function object(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function petRecords(v) {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') {
    try { return petRecords(JSON.parse(v)); } catch (_) { return []; }
  }
  if (object(v)) {
    if (Array.isArray(v.pets)) return v.pets;
    // Older adapter stored pets as { "1300000001": {...}, ... }.
    return Object.values(v);
  }
  return [];
}

function readPetIds() {
  try {
    const ids = fs.readFileSync(PET_IDS_FILE, 'utf8')
      .split(/\r?\n/)
      .map(s => Number(s.trim()))
      .filter(Number.isSafeInteger)
      .filter(id => id > 0);
    if (ids.length) return ids;
  } catch (_) {}
  return ITEMS
    .map(x => num(x && x.id))
    .filter(id => id > 0 && id >= 1300000000 && id <= 1300000999 && id % 10 === 1);
}

const PET_IDS = Array.from(new Set(readPetIds()));

const PET_NAMES = new Map([
  [1300000001, 'Kitty'],
  [1300000011, 'Mechanical Pup'],
  [1300000021, 'Night Panther']
]);

// items.json contains item records, not pet protobuf metadata. Use it only to
// validate that an ID exists in the bundled item catalog.
const ITEM_ID_SET = new Set(ITEMS.map(x => num(x && x.id)).filter(Boolean));

function isPetId(id) {
  return PET_IDS.includes(num(id));
}

function isItemPetId(id) {
  return isPetId(id) && ITEM_ID_SET.has(num(id));
}

function defaultName(id) {
  return PET_NAMES.get(num(id)) || '';
}

function parsePet(raw, fallbackId = 0) {
  if (!object(raw)) return null;
  const id = num(raw.id, fallbackId);
  if (!isPetId(id)) return null;

  const skills = arr(raw.skills).map(s => ({
    skill_id: num(s && (s.skill_id ?? s.id)),
    skill_level: Math.max(1, num(s && s.skill_level, 1))
  })).filter(s => s.skill_id > 0);

  const actions = arr(raw.actions).map(num).filter(x => x > 0);

  return {
    id,
    name: raw.name != null && String(raw.name).trim()
      ? String(raw.name)
      : defaultName(id),
    level: Math.min(7, Math.max(1, num(raw.level, 1))),
    exp: Math.max(0, num(raw.exp, 0)),
    is_selected: !!raw.is_selected,
    skin_id: Math.max(0, num(raw.skin_id, 0)),
    actions,
    skills,
    selected_skill_id: Math.max(0, num(raw.selected_skill_id, 0))
  };
}

function inventoryItems(account) {
  const bp = account && account.backpack;
  if (!bp) return [];
  return arr(bp.items);
}

function ensurePetFood(account) {
  if (!account) return;
  if (!account.backpack || typeof account.backpack !== 'object') account.backpack = { items: [] };
  if (!Array.isArray(account.backpack.items)) account.backpack.items = [];
  let item = account.backpack.items.find(x => num(x && x.id) === PET_FOOD_ID);
  if (!item) { item = { id: PET_FOOD_ID, cnt: PET_FOOD_COUNT, expire_time: 0, left_use_times: -1, history_owned_cnt: PET_FOOD_COUNT, item_status: 1 }; account.backpack.items.push(item); }
  else { item.cnt = Math.max(PET_FOOD_COUNT, num(item.cnt)); item.history_owned_cnt = Math.max(PET_FOOD_COUNT, num(item.history_owned_cnt)); }
  return item;
}

/*
 * Read ownership from the persistent account only.
 * A global items.json entry is NOT ownership.
 */
function readOwnedPetIds(account) {
  const ids = new Set(ALWAYS_UNLOCKED_PET_IDS);

  for (const raw of petRecords(account && account.pets)) {
    const p = parsePet(raw);
    if (p) ids.add(p.id);
  }

  // Some older states store inventory but have no account.pets array.
  if (!ids.size) {
    for (const item of inventoryItems(account)) {
      const id = num(item && item.id);
      if (isItemPetId(id)) ids.add(id);
    }
  }

  // Legacy single-pet state.
  if (!ids.size && object(account && account.pet)) {
    const p = parsePet(account.pet);
    if (p) ids.add(p.id);
  }

  return ids;
}

function selectedIdFromAccount(account, owned) {
  const legacy = num(account && account.pet && account.pet.id);
  if (legacy && owned.has(legacy)) return legacy;

  for (const raw of petRecords(account && account.pets)) {
    const p = parsePet(raw);
    if (p && p.is_selected && owned.has(p.id)) return p.id;
  }

  return 0;
}

/*
 * Normalize the representation only. It does NOT manufacture missing pets.
 * Returns the selected pet as `.selected`, which existing group code expects.
 */
function normalizePets(account) {
  if (!account || typeof account !== 'object') {
    return { pets: [], selected: null, changed: false };
  }

  ensurePetFood(account);
  const owned = readOwnedPetIds(account);
  const old = petRecords(account.pets);
  const byId = new Map();

  // Preserve the complete persisted pet records first.
  for (const raw of old) {
    const p = parsePet(raw);
    if (p && owned.has(p.id) && !byId.has(p.id)) byId.set(p.id, p);
  }

  // If ownership came from inventory, create only the minimal in-memory record
  // required by protobuf. This becomes persisted only when a handler saves.
  for (const id of owned) {
    if (!byId.has(id)) byId.set(id, parsePet({
      id,
      name: defaultName(id),
      level: 1,
      exp: 0,
      is_selected: false,
      skin_id: 0,
      actions: [],
      skills: [],
      selected_skill_id: 0
    }));
  }

  const pets = Array.from(byId.values());
  // If the persistent inventory contains a pet skin, expose it for the
  // corresponding owned pet. Global items.json is never treated as ownership.
  const inventory = inventoryItems(account);
  for (const item of inventory) {
    const itemId = num(item && item.id);
    const petId = itemId - 10000000;
    if (itemId >= 1310000001 && itemId <= 1310000126 && isPetId(petId)) {
      const p = byId.get(petId);
      if (p && !p.skin_id) p.skin_id = itemId;
    }
  }

  const selectedId = selectedIdFromAccount(account, owned) ||
    (pets[0] ? pets[0].id : 0);

  for (const p of pets) p.is_selected = p.id === selectedId;

  const selected = pets.find(p => p.id === selectedId) || null;

  // Canonicalize only when account already has pet records, or when inventory
  // proves ownership. Never append the global pet catalog.
  let changed = false;
  const canonical = pets;
  if (JSON.stringify(arr(account.pets)) !== JSON.stringify(canonical)) {
    account.pets = canonical;
    changed = true;
  }
  if (selected) {
    const oldSelected = num(account.pet && account.pet.id);
    if (oldSelected !== selected.id ||
        !object(account.pet) ||
        num(account.pet.skin_id) !== selected.skin_id ||
        num(account.pet.level) !== selected.level ||
        num(account.pet.exp) !== selected.exp ||
        String(account.pet.name || '') !== String(selected.name || '')) {
      account.pet = selected;
      changed = true;
    }
  } else if (account.pet != null) {
    account.pet = null;
    changed = true;
  }

  return { pets, selected, changed };
}

function hydratePetState(account) {
  return normalizePets(account);
}

function getPets(account) {
  return normalizePets(account).pets;
}

function getPet(account, petId) {
  const id = num(petId);
  return getPets(account).find(p => p.id === id) || null;
}

function selectPet(account, petId) {
  const pet = getPet(account, petId);
  if (!pet) return null;

  const pets = getPets(account);
  for (const p of pets) p.is_selected = p.id === pet.id;
  account.pet = pet;
  return pet;
}

function toPetInfo(p) {
  if (!p) return null;
  return {
    id: num(p.id),
    name: p.name || '',
    level: Math.max(1, num(p.level, 1)),
    exp: Math.max(0, num(p.exp, 0)),
    is_selected: !!p.is_selected,
    skin_id: Math.max(0, num(p.skin_id, 0)),
    actions: arr(p.actions).map(num).filter(x => x > 0),
    skills: arr(p.skills).map(s => ({
      skill_id: num(s && (s.skill_id ?? s.id)),
      skill_level: Math.max(1, num(s && s.skill_level, 1))
    })).filter(s => s.skill_id > 0),
    selected_skill_id: Math.max(0, num(p.selected_skill_id, 0))
  };
}

function listResponse(account) {
  const pets = getPets(account);

  // CSGetPetListRes fields are:
  // pets=proto.PetInfo[], skins=PetSkinInfo[], actions=PetActionInfo[],
  // skills=tcp.PetSkillInfo[].
  const skins = [];
  const actions = [];
  const skills = [];

  for (const p of pets) {
    if (p.skin_id > 0) {
      skins.push({
        pet_id: p.id,
        skin_id: p.skin_id,
        is_selected: true
      });
    }
    for (const actionId of p.actions) {
      actions.push({ pet_id: p.id, action_id: actionId });
    }
    for (const s of p.skills) {
      skills.push({
        pet_id: p.id,
        skill_id: s.skill_id,
        skill_level: s.skill_level
      });
    }
  }

  return {
    pets: pets.map(toPetInfo),
    skins,
    actions,
    skills
  };
}

function ownedPetIds(account) {
  return Array.from(readOwnedPetIds(account));
}

function defaultSkinId(petId) {
  // Only a catalog relation; it is never assigned automatically to the player.
  const id = num(petId);
  const candidate = id + 10000000;
  return ITEM_ID_SET.has(candidate) ? candidate : 0;
}

module.exports = {
  PET_FOOD_ID, PET_FOOD_COUNT, ensurePetFood, ALWAYS_UNLOCKED_PET_IDS,
  PET_CATALOG: PET_IDS.map(id => ({ id, name: defaultName(id) })),
  PET_IDS,
  ITEM_ID_SET,
  num,
  safeArray: arr,
  arr,
  isPetId,
  isItemPetId,
  ownedPetIds,
  ensurePets: normalizePets,
  normalizePets,
  hydratePetState,
  getPets,
  getPet,
  selectPet,
  toPetInfo,
  listResponse,
  defaultSkinId
};
