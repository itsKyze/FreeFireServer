/**
 * GetLimitedEventOpenEntries
 *
 * No standalone response message for this command exists in the supplied
 * proto.proto. BigEventEntryDesc is exposed by CSGetLimitedEventOpenInfoRes,
 * so the handler uses that proto and fills field #3 (entries).
 */
'use strict';

const { requireAccount, nowSecs } = require('./_shared');

const DEFAULT_EVENT_ID = 21; // COW.EventID_EventID_HURRICANEB
const DEFAULT_ENTRY_ID = 21;
const EVENT_DURATION = 365 * 24 * 60 * 60;

function n(v, d) {
  const x = Number(v);
  return Number.isFinite(x) ? x : d;
}

function entry(account) {
  const src = account && (account.limited_event || account.big_event || account.event);
  const obj = src && typeof src === 'object' ? src : {};
  const now = nowSecs();
  const start = n(obj.start_timestamp || obj.startTimestamp, now - 60);
  const end = n(obj.end_timestamp || obj.endTimestamp, now + EVENT_DURATION);
  const eventId = n(obj.event_id || obj.eventId, DEFAULT_EVENT_ID);

  return {
    event_id: eventId,
    entry_id: n(obj.entry_id || obj.entryId, DEFAULT_ENTRY_ID),
    start_time: String(obj.start_time || new Date(start * 1000).toISOString()),
    end_time: String(obj.end_time || new Date(end * 1000).toISOString()),
    start_timestamp: start,
    end_timestamp: end,
    entry_icon: String(obj.entry_icon || obj.entryIcon || 'UIHoodedkillerBLobbyEntrance'),
    title: String(obj.title || "Assassin's Creed"),
    go_pos: String(obj.go_pos || obj.goPos || ''),
    web_url: String(obj.web_url || obj.webUrl || ''),
    is_main_activity: String(obj.is_main_activity || obj.isMainActivity || '1'),
    cdn_image: String(obj.cdn_image || obj.cdnImage || ''),
    award_icon: String(obj.award_icon || obj.awardIcon || ''),
    title_cdn: String(obj.title_cdn || obj.titleCdn || ''),
    award_bg_cdn: String(obj.award_bg_cdn || obj.awardBgCdn || ''),
    title_language: String(obj.title_language || obj.titleLanguage || 'default'),
    is_push_show: obj.is_push_show === undefined ? true : !!obj.is_push_show,
    sub_go_pos: String(obj.sub_go_pos || obj.subGoPos || '')
  };
}

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const e = entry(account);
  if (ctx.logger) ctx.logger.info(`[GetLimitedEventOpenEntries] uid=${account.uid} event=${e.event_id} entry=${e.entry_id}`);

  return { entries: [e] };
}

module.exports = {
  endpoint: 'GetLimitedEventOpenEntries',
  reqType: null,
  resType: 'CSGetLimitedEventOpenInfoRes',
  handler
};
