'use strict';

const crypto = require('crypto');
const { getRepo } = require('../db/repo');

const EDIT = 1;
const SHARE = 2;
const SUBSCRIPTION = 3;
const CLASSIC = 4;
const EMPTY = 0;
const NORMAL = 1;
const LOCK = 2;
const UPDATABLE = 3;
const DELETED = 4;
const EXPIRED = 5;
const BAN = 6;

function now() { return Date.now(); }
function n(v, d = 0) { const x = Number(v); return Number.isFinite(x) ? x : d; }
function s(v, d = '') { return v == null ? d : String(v); }

function bytesIn(v) {
  // protobufjs is configured with { bytes: Buffer }, so inbound byte fields
  // should normally be Buffers. Persisted account.state fields are base64 strings.
  if (v == null) return Buffer.alloc(0);
  if (Buffer.isBuffer(v)) return Buffer.from(v);
  if (v instanceof Uint8Array) return Buffer.from(v.buffer, v.byteOffset, v.byteLength);
  if (Array.isArray(v)) return Buffer.from(v);
  if (typeof v === 'string') {
    if (!v) return Buffer.alloc(0);
    // Stored values are base64 strings; do not guess hex because strings such as
    // 'AAAA' are valid base64 and would otherwise be corrupted.
    try { return Buffer.from(v, 'base64'); } catch (_) { return Buffer.alloc(0); }
  }
  if (v && Array.isArray(v.data)) return Buffer.from(v.data);
  return Buffer.alloc(0);
}
function bytesOut(v) { return bytesIn(v); }
function b64(v) { const b = bytesIn(v); return b.length ? b.toString('base64') : ''; }
function keepBytes(oldValue, incomingValue) {
  // An empty field in a broken/partial client upload must not erase a previously
  // saved map payload. Non-empty bytes always replace the stored version.
  const incoming = bytesIn(incomingValue);
  if (incoming.length) return incoming.toString('base64');
  return b64(oldValue);
}
function byteLengths(slot) {
  const out = {};
  for (const k of ['workshop_settings','mode_settings','object_attribute_settings','mini_map_settings','mini_map_object_settings']) {
    out[k] = bytesIn(slot && slot[k]).length;
  }
  return out;
}

function defaultBasic(account, src = {}) {
  const a = account || {};
  return {
    workshop_name: s(src.workshop_name, 'Без названия'),
    author_id: n(src.author_id, n(a.uid)),
    perf_cost: n(src.perf_cost, n(src.performance_cost)),
    update_time: n(src.update_time, now()),
    resource_statistics: n(src.resource_statistics),
    author_name: s(src.author_name, s(a.nickname, 'Player')),
    like_count: n(src.like_count),
    subscribe_count: n(src.subscribe_count),
    workshop_desc: s(src.workshop_desc),
    game_mode: n(src.game_mode, 15),
    group_mode: n(src.group_mode, 3),
    tags: Array.isArray(src.tags) ? src.tags.map(Number) : [],
    mode_settings: bytesOut(src.mode_settings),
    team_count: n(src.team_count, 2),
    mini_map_settings: bytesOut(src.mini_map_settings),
    mini_map_object_settings: bytesOut(src.mini_map_object_settings)
  };
}

function basicToStore(b) {
  const x = { ...b };
  x.mode_settings = b64(x.mode_settings);
  x.mini_map_settings = b64(x.mini_map_settings);
  x.mini_map_object_settings = b64(x.mini_map_object_settings);
  return x;
}
function basicFromStore(b) {
  if (!b) return null;
  return {
    ...b,
    mode_settings: bytesOut(b.mode_settings),
    mini_map_settings: bytesOut(b.mini_map_settings),
    mini_map_object_settings: bytesOut(b.mini_map_object_settings)
  };
}

function slotMap(account) {
  // Some 1.69.1 clients call no-body Workshop info endpoints without the
  // account object being attached by older router builds. Never let that
  // turn a harmless info request into HTTP 500.
  if (!account || typeof account !== 'object') return {
    edit_slots: [], share_slots: [], subscribe_slots: [], classic_slots: [],
    history: [],
    account_info: { exp: 0, create_times: 0, liked_times: 0, play_duration: 0, play_count: 0, create_room_times: 0, subscription_times: 0 }
  };
  account.workshop = account.workshop && typeof account.workshop === 'object' ? account.workshop : {};
  const w = account.workshop;
  if (w.edit_slots && !Array.isArray(w.edit_slots)) w.edit_slots = Object.values(w.edit_slots);
  if (w.share_slots && !Array.isArray(w.share_slots)) w.share_slots = Object.values(w.share_slots);
  if (w.subscribe_slots && !Array.isArray(w.subscribe_slots)) w.subscribe_slots = Object.values(w.subscribe_slots);
  if (!Array.isArray(w.edit_slots)) w.edit_slots = [];
  if (!Array.isArray(w.share_slots)) w.share_slots = [];
  if (!Array.isArray(w.subscribe_slots)) w.subscribe_slots = [];
  if (w.classic_slots && !Array.isArray(w.classic_slots)) w.classic_slots = Object.values(w.classic_slots);
  if (!Array.isArray(w.classic_slots)) w.classic_slots = [];
  if (!Array.isArray(w.history)) w.history = [];
  if (!w.account_info || typeof w.account_info !== 'object') {
    w.account_info = { exp: 0, create_times: 0, liked_times: 0, play_duration: 0, play_count: 0, create_room_times: 0, subscription_times: 0 };
  }
  return w;
}

function findSlot(list, id) { return list.find(x => n(x.slot_id) === n(id)); }
function upsertSlot(list, obj) {
  const i = list.findIndex(x => n(x.slot_id) === n(obj.slot_id));
  if (i >= 0) list[i] = { ...list[i], ...obj };
  else list.push(obj);
  return i >= 0 ? list[i] : obj;
}

function slotState(list, id) {
  const x = findSlot(list, id);
  return x ? n(x.slot_state, EMPTY) : EMPTY;
}

function ensureEditSlot(account, id = 1) {
  const w = slotMap(account);
  let slot = findSlot(w.edit_slots, id);
  if (!slot) {
    slot = { slot_id: n(id, 1), slot_state: LOCK, workshop_basic_info: null,
      workshop_settings: '', mode_settings: '', object_attribute_settings: '', mini_map_settings: '', mini_map_object_settings: '' };
    w.edit_slots.push(slot);
  }
  return slot;
}

function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const buf = crypto.randomBytes(8);
  for (let i = 0; i < 8; i++) out += alphabet[buf[i] % alphabet.length];
  return out;
}

async function allAccounts() {
  const repo = getRepo();
  if (typeof repo.listAccounts === 'function') return repo.listAccounts(500);
  return [];
}

async function findPublished(code) {
  const wanted = s(code).trim().toUpperCase();
  if (!wanted) return null;
  for (const account of await allAccounts()) {
    const w = slotMap(account);
    const slot = w.share_slots.find(x => s(x.workshop_code).toUpperCase() === wanted && n(x.slot_state) === NORMAL);
    if (slot) return { account, slot };
  }
  return null;
}

function publicBasic(account, slot) {
  return basicFromStore(slot && (slot.workshop_basic_info || slot.basic_info)) || defaultBasic(account);
}

function editInfo(account, slot) {
  return {
    slot_id: n(slot.slot_id),
    slot_state: n(slot.slot_state, EMPTY),
    workshop_basic_info: publicBasic(account, slot)
  };
}
function shareInfo(account, slot) {
  return {
    slot_id: n(slot.slot_id),
    slot_state: n(slot.slot_state, EMPTY),
    workshop_code: s(slot.workshop_code),
    workshop_basic_info: publicBasic(account, slot)
  };
}
function subscribeInfo(account, slot) {
  return {
    slot_id: n(slot.slot_id),
    slot_state: n(slot.slot_state, EMPTY),
    workshop_code: s(slot.workshop_code),
    workshop_basic_info: publicBasic(account, slot)
  };
}

function mapPayload(slot) {
  return {
    workshop_settings: bytesOut(slot && slot.workshop_settings),
    mode_settings: bytesOut(slot && slot.mode_settings),
    object_attribute_settings: bytesOut(slot && slot.object_attribute_settings)
  };
}

function clonePublishedToSubscription(source, slotId) {
  return {
    slot_id: n(slotId),
    slot_state: NORMAL,
    workshop_code: s(source.workshop_code),
    workshop_basic_info: source.workshop_basic_info,
    workshop_settings: s(source.workshop_settings),
    mode_settings: s(source.mode_settings),
    object_attribute_settings: s(source.object_attribute_settings),
    mini_map_settings: s(source.mini_map_settings),
    mini_map_object_settings: s(source.mini_map_object_settings),
    update_time: n(source.update_time, now())
  };
}

function findLocalMap(account, slotId, slotType = EDIT) {
  const w = slotMap(account);
  const id = n(slotId, 1);
  if (slotType === SHARE) return findSlot(w.share_slots, id);
  if (slotType === SUBSCRIPTION) return findSlot(w.subscribe_slots, id);
  if (slotType === CLASSIC) return findSlot(w.classic_slots, id);
  return findSlot(w.edit_slots, id);
}

function ensureStats(w) {
  const x = w.account_info;
  for (const k of ['exp','create_times','liked_times','play_duration','play_count','create_room_times','subscription_times']) {
    if (x[k] == null) x[k] = 0;
  }
  return x;
}

async function persist(ctx) {
  if (ctx && ctx.account) ctx.savePlayer();
}

function nowSecs() { return Math.floor(Date.now() / 1000); }
function b(v) { return bytesIn(v); }
function storedBytes(v) { return bytesIn(v); }
function ensure(account) { return slotMap(account); }
function initSlots(w) { for (const id of [1,2,3]) { if (!findSlot(w.edit_slots,id)) w.edit_slots.push({slot_id:id,slot_state:id===1?LOCK:LOCK}); if (!findSlot(w.share_slots,id)) w.share_slots.push({slot_id:id,slot_state:EMPTY,workshop_code:''}); if (!findSlot(w.subscribe_slots,id)) w.subscribe_slots.push({slot_id:id,slot_state:EMPTY,workshop_code:''}); } return w; }
function ensureReady(account) { const w = slotMap(account); return initSlots(w); }
function requireWorkshopAccount(ctx) { return ctx && ctx.account ? (ensureReady(ctx.account), ctx.account) : null; }
function saveBasic(slot, req, account, ts) { const basic = defaultBasic(account, req); slot.workshop_basic_info = basicToStore(basic); slot.basic_info = basicToStore(basic); slot.workshop_settings=b64(req.workshop_settings); slot.mode_settings=b64(req.mode_settings); slot.object_attribute_settings=b64(req.object_attribute_settings); slot.mini_map_settings=b64(req.mini_map_settings); slot.mini_map_object_settings=b64(req.mini_map_object_settings); slot.update_time=ts; }
function basicFromSlot(slot, account) { return basicFromStore(slot && (slot.workshop_basic_info || slot.basic_info)) || defaultBasic(account); }
function makeCodeCompat(uid, slotId) { return makeCode(); }
function cloneWorkshop(slot) { return mapPayload(slot); }
function slotByCode(w, code) { const c=s(code).toUpperCase(); return [...(w.share_slots||[]),...(w.subscribe_slots||[]),...(w.edit_slots||[])].find(x=>s(x.workshop_code).toUpperCase()===c) || null; }
function allShared(w) { return (w.share_slots||[]).filter(x=>n(x.slot_state)===NORMAL&&x.workshop_code); }
function allLatest(w) { return (w.latest||[]).slice().sort((a,b)=>n(b.update_time)-n(a.update_time)); }
function accountStats(w) { return { exp:n(w.account_info&&w.account_info.exp), create_times:n(w.account_info&&w.account_info.create_times), liked_times:n(w.account_info&&w.account_info.liked_times), play_duration:n(w.account_info&&w.account_info.play_duration), play_count:n(w.account_info&&w.account_info.play_count), create_room_times:n(w.account_info&&w.account_info.create_room_times), subscription_times:n(w.account_info&&w.account_info.subscription_times) }; }
function publicBasicCompat(slot, account) { return basicFromSlot(slot, account); }

module.exports = {
  EDIT, SHARE, SUBSCRIPTION, CLASSIC, EMPTY, NORMAL, LOCK, UPDATABLE, DELETED, EXPIRED, BAN,
  now, n, s, bytesIn, bytesOut, b64, defaultBasic, basicToStore, basicFromStore,
  slotMap, findSlot, upsertSlot, ensureEditSlot, makeCode, allAccounts, findPublished,
  publicBasic, editInfo, shareInfo, subscribeInfo, mapPayload, clonePublishedToSubscription, keepBytes, byteLengths,
  findLocalMap, ensureStats, persist, nowSecs, b, storedBytes, ensure, initSlots, ensureReady, requireWorkshopAccount, saveBasic, basicFromSlot, makeCodeCompat, cloneWorkshop, slotByCode, allShared, allLatest, accountStats, publicBasicCompat
};
