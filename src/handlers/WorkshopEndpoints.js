'use strict';
const W = require('./_workshop');

function upload(req, ctx) {
  const w = W.ensureReady(ctx.account);
  const slotId = Math.max(1, Math.min(3, W.n(req && req.slot_id, 1)));
  const slot = W.ensureEditSlot(ctx.account, slotId);
  const previousBasic = W.basicFromStore(slot.workshop_basic_info || slot.basic_info) || {};
  const basic = W.defaultBasic(ctx.account, { ...previousBasic, ...(req || {}) });
  // Store bytes independently of display metadata. Never let an empty/missing
  // field from a partial upload wipe a previously saved map payload.
  slot.workshop_settings = W.keepBytes(slot.workshop_settings, req && req.workshop_settings);
  slot.mode_settings = W.keepBytes(slot.mode_settings, req && req.mode_settings);
  slot.object_attribute_settings = W.keepBytes(slot.object_attribute_settings, req && req.object_attribute_settings);
  slot.mini_map_settings = W.keepBytes(slot.mini_map_settings, req && req.mini_map_settings);
  slot.mini_map_object_settings = W.keepBytes(slot.mini_map_object_settings, req && req.mini_map_object_settings);
  basic.mode_settings = W.bytesOut(slot.mode_settings);
  basic.mini_map_settings = W.bytesOut(slot.mini_map_settings);
  basic.mini_map_object_settings = W.bytesOut(slot.mini_map_object_settings);
  basic.update_time = W.now();
  slot.slot_id = slotId;
  slot.slot_state = W.NORMAL;
  slot.workshop_basic_info = W.basicToStore(basic);
  slot.basic_info = slot.workshop_basic_info; // compatibility with older room/handler paths
  slot.update_time = basic.update_time;
  slot.payload_version = 2;
  slot.payload_lengths = W.byteLengths(slot);
  W.ensureStats(w).create_times++;
  W.ensureStats(w).exp += 1;
  ctx.savePlayer();
  const lengths = W.byteLengths(slot);
  const raw = Buffer.isBuffer(ctx.rawRequest) ? ctx.rawRequest : Buffer.alloc(0);
  ctx.logger.info(`[workshop] upload uid=${ctx.account.uid} slot=${slotId} name=${JSON.stringify(basic.workshop_name)} keys=${Object.keys(req || {}).join(',')} bytes=${JSON.stringify(lengths)} code=${slot.workshop_code || ''} raw=${raw.length}B hex=${raw.subarray(0, 96).toString('hex')}`);
  if (!lengths.workshop_settings || !lengths.object_attribute_settings) {
    ctx.logger.warn(`[workshop] upload incomplete uid=${ctx.account.uid} slot=${slotId}; empty payload fields preserved from prior save when available`);
  }
  return { share_slot_id: 0, share_slot_state: 0, update_time: slot.update_time };
}

function download(req, ctx) {
  const slotType = W.n(req && req.slot_type, W.EDIT) || W.EDIT;
  const slotId = Math.max(1, Math.min(3, W.n(req && req.slot_id, 1)));
  const slot = W.findLocalMap(ctx.account, slotId, slotType);
  if (!slot) {
    ctx.logger.warn(`[workshop] download miss uid=${ctx.account.uid} slot_type=${slotType} slot=${slotId}`);
    return { slot_type: slotType, slot_id: slotId };
  }
  const lengths = W.byteLengths(slot);
  ctx.logger.info(`[workshop] download uid=${ctx.account.uid} slot_type=${slotType} slot=${slotId} bytes=${JSON.stringify(lengths)}`);
  return { ...W.mapPayload(slot), slot_type: slotType, slot_id: slotId };
}

function basicInfo(req, ctx) {
  const w = W.slotMap(ctx.account);
  const type = W.n(req.slot_type, 0);
  const edit = w.edit_slots.map(s => W.editInfo(ctx.account, s));
  const share = w.share_slots.map(s => W.shareInfo(ctx.account, s));
  const sub = w.subscribe_slots.map(s => W.subscribeInfo(ctx.account, s));
  const classic = w.classic_slots.map(s => W.shareInfo(ctx.account, s));
  if (type === W.EDIT) return { edit_slots_info: edit, share_slots_info: [], subscribe_slots_info: [], classic_slots_info: [], workshop_banned: false };
  if (type === W.SHARE) return { edit_slots_info: [], share_slots_info: share, subscribe_slots_info: [], classic_slots_info: [], workshop_banned: false };
  if (type === W.SUBSCRIPTION) return { edit_slots_info: [], share_slots_info: [], subscribe_slots_info: sub, classic_slots_info: [], workshop_banned: false };
  if (type === W.CLASSIC) return { edit_slots_info: [], share_slots_info: [], subscribe_slots_info: [], classic_slots_info: classic, workshop_banned: false };
  return { edit_slots_info: edit, share_slots_info: share, subscribe_slots_info: sub, classic_slots_info: classic, workshop_banned: false };
}

function unlock(req, ctx) {
  const w = W.slotMap(ctx.account);
  const slot = W.ensureEditSlot(ctx.account, 1);
  slot.slot_state = W.NORMAL;
  if (!W.findSlot(w.share_slots, 1)) w.share_slots.push({ slot_id: 1, slot_state: W.EMPTY, workshop_code: '' });
  ctx.savePlayer();
  return { share_slot_id: 1, share_slot_state: W.NORMAL };
}

function share(req, ctx) {
  const w = W.slotMap(ctx.account);
  const slotId = W.n(req.slot_id, 1);
  const edit = W.findSlot(w.edit_slots, slotId);
  if (!edit || W.n(edit.slot_state) === W.LOCK || !(edit.workshop_basic_info || edit.basic_info)) {
    return { slot_id: slotId, workshop_code: '', share_slot_state: W.EMPTY, update_time: 0 };
  }
  let shareSlot = W.findSlot(w.share_slots, slotId);
  if (!shareSlot) { shareSlot = { slot_id: slotId, slot_state: W.EMPTY, workshop_code: '' }; w.share_slots.push(shareSlot); }
  if (!req.is_update || !shareSlot.workshop_code) shareSlot.workshop_code = W.makeCode();
  shareSlot.slot_state = W.NORMAL;
  shareSlot.workshop_basic_info = edit.workshop_basic_info || edit.basic_info;
  shareSlot.basic_info = shareSlot.workshop_basic_info;
  for (const key of ['workshop_settings','mode_settings','object_attribute_settings','mini_map_settings','mini_map_object_settings']) shareSlot[key] = W.keepBytes(shareSlot[key], edit[key]);
  shareSlot.payload_version = 2;
  shareSlot.payload_lengths = W.byteLengths(shareSlot);
  shareSlot.update_time = W.now();
  ctx.savePlayer();
  ctx.logger.info(`[workshop] share uid=${ctx.account.uid} slot=${slotId} code=${shareSlot.workshop_code} update=${!!req.is_update}`);
  return { slot_id: slotId, workshop_code: shareSlot.workshop_code, share_slot_state: W.NORMAL, update_time: shareSlot.update_time };
}

async function search(req) {
  const found = await W.findPublished(req.workshop_code);
  if (!found) return { workshop_basic_info: {} };
  return { workshop_basic_info: W.publicBasic(found.account, found.slot) };
}

async function preview(req) {
  const found = await W.findPublished(req.workshop_code);
  if (!found) return {};
  return W.mapPayload(found.slot);
}

async function subscribe(req, ctx) {
  const found = await W.findPublished(req.workshop_code);
  if (!found) return { workshop_basic_info: {}, workshop_code: '' };
  const w = W.slotMap(ctx.account);
  const slotId = W.n(req.slot_id, 1);
  const sub = W.clonePublishedToSubscription(found.slot, slotId);
  W.upsertSlot(w.subscribe_slots, sub);
  W.ensureStats(w).subscription_times++;
  ctx.savePlayer();
  return { workshop_basic_info: W.publicBasic(found.account, found.slot), workshop_code: found.slot.workshop_code };
}

function updateBasic(req, ctx) {
  const slot = W.findLocalMap(ctx.account, req.slot_id, W.n(req.slot_type, W.EDIT));
  if (!slot) return { slot_id: W.n(req.slot_id), slot_type: W.n(req.slot_type), update_time: 0 };
  const incoming = req.basic_info || {};
  const current = W.basicFromStore(slot.workshop_basic_info || slot.basic_info) || W.defaultBasic(ctx.account);
  for (const key of ['mode_settings','mini_map_settings','mini_map_object_settings']) {
    if (Object.prototype.hasOwnProperty.call(incoming, key)) slot[key] = W.keepBytes(slot[key], incoming[key]);
  }
  const merged = W.defaultBasic(ctx.account, { ...current, ...incoming, update_time: W.now() });
  merged.mode_settings = W.bytesOut(slot.mode_settings || merged.mode_settings);
  merged.mini_map_settings = W.bytesOut(slot.mini_map_settings || merged.mini_map_settings);
  merged.mini_map_object_settings = W.bytesOut(slot.mini_map_object_settings || merged.mini_map_object_settings);
  slot.workshop_basic_info = W.basicToStore(merged);
  slot.basic_info = slot.workshop_basic_info;
  slot.update_time = merged.update_time;
  if (W.n(req.slot_type, W.EDIT) === W.SHARE) {
    const sh = W.findSlot(W.slotMap(ctx.account).share_slots, req.slot_id);
    if (sh) { sh.workshop_basic_info = slot.workshop_basic_info; sh.basic_info = sh.workshop_basic_info; for (const key of ['workshop_settings','mode_settings','object_attribute_settings','mini_map_settings','mini_map_object_settings']) sh[key] = W.keepBytes(sh[key], slot[key]); sh.update_time = slot.update_time; sh.payload_lengths = W.byteLengths(sh); }
  }
  ctx.savePlayer();
  return { slot_id: W.n(req.slot_id), slot_type: W.n(req.slot_type), update_time: slot.update_time };
}

function deleteInfo(req, ctx) {
  const w = W.slotMap(ctx.account);
  const type = W.n(req.slot_type, W.EDIT);
  const list = type === W.SHARE ? w.share_slots : type === W.SUBSCRIPTION ? w.subscribe_slots : type === W.CLASSIC ? w.classic_slots : w.edit_slots;
  const slot = W.findSlot(list, req.slot_id);
  if (slot) { slot.slot_state = W.DELETED; slot.workshop_code = slot.workshop_code || ''; slot.update_time = W.now(); }
  ctx.savePlayer();
  return { slot_type: type, slot_id: W.n(req.slot_id) };
}

async function latest(ctx) {
  const accounts = await W.allAccounts();
  const rows = [];
  for (const account of accounts) for (const slot of W.slotMap(account).share_slots) {
    if (W.n(slot.slot_state) !== W.NORMAL || !slot.workshop_code) continue;
    rows.push({ account, slot });
  }
  rows.sort((a,b) => W.n(b.slot.update_time) - W.n(a.slot.update_time));
  return { latest_infos: rows.slice(0, 20).map(({account,slot}) => ({ workshop_basic_info: W.publicBasic(account,slot), slot_state: W.NORMAL, workshop_code: slot.workshop_code, play_at: W.n(slot.update_time) })) };
}

async function recommendation() {
  const accounts = await W.allAccounts();
  const rows = [];
  for (const account of accounts) for (const slot of W.slotMap(account).share_slots) {
    if (W.n(slot.slot_state) !== W.NORMAL || !slot.workshop_code) continue;
    rows.push({ account, slot });
  }
  rows.sort((a,b) => W.n(b.slot.update_time) - W.n(a.slot.update_time));
  const hot = rows.slice(0, 20).map(({account,slot}, i) => ({ order: i + 1, picture: '', map_logo: 0, workshop_basic_info: W.publicBasic(account,slot), workshop_code: slot.workshop_code }));
  const weekly = rows.slice(0, 20).map(({account,slot}, i) => ({ order: i + 1, map_score: W.n(slot.workshop_basic_info && slot.workshop_basic_info.like_count), workshop_basic_info: W.publicBasic(account,slot), workshop_code: slot.workshop_code, picture: '' }));
  return { hot_infos: hot, weekly_leaderboard_infos: weekly };
}

async function personalRecommendation(req, ctx) {
  // This endpoint has no protobuf request body. The router still invokes
  // handlers as (req, ctx), so the old one-argument version received req={}
  // as "ctx" and crashed on ctx.account.
  // Return published maps just like the recommendation feed; this also makes
  // the personal Workshop screen useful when the client sends an empty body.
  const accounts = await W.allAccounts();
  const rows = [];
  for (const account of accounts) {
    for (const slot of W.slotMap(account).share_slots) {
      if (W.n(slot.slot_state) !== W.NORMAL || !slot.workshop_code) continue;
      rows.push({ account, slot });
    }
  }
  rows.sort((a, b) => W.n(b.slot.update_time) - W.n(a.slot.update_time));
  return {
    workshop_personal_recommendation_infos: rows.slice(0, 20).map(({ account, slot }) => ({
      workshop_code: slot.workshop_code,
      workshop_basic_info: W.publicBasic(account, slot)
    }))
  };
}

async function history(req, ctx) {
  // Empty-body endpoint: use the authenticated context, not req={}
  // (router invokes handlers as (req, ctx)).
  const w = W.slotMap(ctx && ctx.account);
  return {
    history_infos: Array.isArray(w.history)
      ? w.history.slice(0, 50).map(h => ({
          ...h,
          workshop_basic_info: W.basicFromStore(h.workshop_basic_info) || {}
        }))
      : []
  };
}

function accountInfo(req, ctx) {
  // CSGetWorkshopAccountInfoReq has no protobuf request body. The router
  // calls handler(req, ctx), so ctx must be the second argument.
  const w = W.slotMap(ctx && ctx.account);
  return { account_info: W.ensureStats(w) };
}

async function matchInfo(req) {
  const accounts = await W.allAccounts();
  const rows = [];
  for (const account of accounts) for (const slot of W.slotMap(account).share_slots) if (W.n(slot.slot_state) === W.NORMAL && slot.workshop_code) rows.push(slot);
  return { group_mode: rows.length ? W.n(rows[0].workshop_basic_info && rows[0].workshop_basic_info.group_mode, 3) : 3, workshop_codes: rows.slice(0, 20).map(s => s.workshop_code), is_workshop_team_contest: false, workshop_team_counts: [] };
}

function like(req, ctx) {
  ctx.account.workshop = W.slotMap(ctx.account);
  const code = W.s(req.workshop_code).toUpperCase();
  const own = ctx.account.workshop.share_slots.find(s => W.s(s.workshop_code).toUpperCase() === code);
  if (own) {
    const b = W.basicFromStore(own.workshop_basic_info) || W.defaultBasic(ctx.account);
    b.like_count = W.n(b.like_count) + 1;
    own.workshop_basic_info = W.basicToStore(b);
    W.ensureStats(ctx.account.workshop).liked_times++;
    ctx.savePlayer();
  }
  return {};
}

function weaponRack(req, ctx) {
  ctx.account.weapon_rack = Array.isArray(req.weapon_ids) ? req.weapon_ids.map(Number).slice(0, 64) : [];
  ctx.savePlayer();
  return {};
}

function lobbyDisplay(req, ctx) {
  ctx.account.lobby_display = {
    display_slot_type: W.n(req.display_slot_type),
    display_slot_id: W.n(req.display_slot_id),
    auto_rotate: W.n(req.auto_rotate)
  };
  ctx.savePlayer();
  return {};
}

module.exports = {
  endpoints: [
    { endpoint:'UploadWorkshop', reqType:'CSUploadWorkshopReq', resType:'CSUploadWorkshopRes', handler:upload },
    { endpoint:'DownloadWorkshop', reqType:'CSDownloadWorkshopReq', resType:'CSDownloadWorkshopRes', handler:download },
    { endpoint:'GetWorkshopBasicInfo', reqType:'CSGetWorkshopBasicInfoReq', resType:'CSGetWorkshopBasicInfoRes', handler:basicInfo },
    { endpoint:'UnlockWorkshopSlot', reqType:'CSUnlockWorkshopSlotReq', resType:'CSUnlockWorkshopSlotRes', handler:unlock },
    { endpoint:'ShareWorkshopSlot', reqType:'CSShareWorkshopSlotReq', resType:'CSShareWorkshopSlotRes', handler:share },
    { endpoint:'DeleteWorkshopInfo', reqType:'CSDeleteWorkshopInfoReq', resType:'CSDeleteWorkshopInfoRes', handler:deleteInfo },
    { endpoint:'PreviewWorkshopCode', reqType:'CSPreviewWorkshopCodeReq', resType:'CSPreviewWorkshopCodeRes', handler:preview },
    { endpoint:'SubscribeWorkshopCode', reqType:'CSSubscribeWorkshopCodeReq', resType:'CSSubscribeWorkshopCodeRes', handler:subscribe },
    { endpoint:'SearchWorkshopCode', reqType:'CSSearchWorkshopCodeReq', resType:'CSSearchWorkshopCodeRes', handler:search },
    { endpoint:'UpdateWorkshopBasicInfo', reqType:'CSUpdateWorkshopBasicInfoReq', resType:'CSUpdateWorkshopBasicInfoRes', handler:updateBasic },
    { endpoint:'GetWorkshopRecommendationInfo', reqType:null, resType:'CSGetWorkshopRecommendationInfoRes', handler:recommendation },
    { endpoint:'GetWorkshopLatestInfo', reqType:null, resType:'CSGetWorkshopLatestInfoRes', handler:latest },
    { endpoint:'GetWorkshopHistoryInfo', reqType:null, resType:'CSGetWorkshopHistoryInfoRes', handler:history },
    { endpoint:'GetWorkshopAccountInfo', reqType:null, resType:'CSGetWorkshopAccountInfoRes', handler:accountInfo },
    { endpoint:'SendWorkshopLike', reqType:'CSSendWorkshopLikeReq', resType:'Empty', handler:like },
    { endpoint:'GetWorkshopMatchInfo', reqType:'CSGetWorkshopMatchInfoReq', resType:'CSGetWorkshopMatchInfoRes', handler:matchInfo },
    { endpoint:'GetWorkshopPersonalRecommendationInfo', reqType:null, resType:'CSGetWorkshopPersonalRecommendationInfoRes', handler:personalRecommendation },
    { endpoint:'SetWeaponRack', reqType:'CSSetWeaponRackReq', resType:'Empty', handler:weaponRack },
    { endpoint:'SetLobbyDisplay', reqType:'CSSetLobbyDisplaySlotsReq', resType:'Empty', handler:lobbyDisplay }
  ]
};
