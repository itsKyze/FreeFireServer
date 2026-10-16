/**
 * GetLimitedEventOpenInfo
 *
 * Proto:
 *   CSGetLimitedEventOpenInfoRes {
 *     repeated BigEventOpenInfoDesc open_infos = 1;
 *     repeated BigEventCDNDesc cdns = 2;
 *     repeated BigEventEntryDesc entries = 3;
 *     repeated BigEventEntranceSettingDesc entrances = 4;
 *     repeated BigEventMovieDesc movies = 5;
 *   }
 *
 * The previous handler returned entrances: [], which tells the 1.69.1 client
 * that there is no Big Event entrance to display.
 */
'use strict';

const { requireAccount, nowSecs } = require('./_shared');

const DEFAULT_EVENT_ID = 21;      // COW.EventID_EventID_HURRICANEB
const DEFAULT_ENTRANCE_ID = 21;   // Hurricane lobby entrance
const EVENT_DURATION = 365 * 24 * 60 * 60;

function num(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function getConfig(account) {
  const src = account && (account.limited_event || account.big_event || account.event);
  const obj = src && typeof src === 'object' ? src : {};
  const now = nowSecs();

  const start = num(obj.start_timestamp || obj.startTimestamp, now - 60);
  const end = num(obj.end_timestamp || obj.endTimestamp, now + EVENT_DURATION);
  const eventId = num(obj.event_id || obj.eventId, DEFAULT_EVENT_ID);
  const entranceId = num(obj.entrance_id || obj.entranceId, DEFAULT_ENTRANCE_ID);
  const display = obj.display === undefined ? true : !!obj.display;
  const isOpen = obj.is_open === undefined ? true : !!obj.is_open;

  return { eventId, entranceId, start, end, display, isOpen, cdn: String(obj.cdn || '') };
}

function build(account) {
  const c = getConfig(account);
  const now = nowSecs();
  const active = c.isOpen && c.display && now >= c.start && now <= c.end;

  return {
    open_infos: [
      {
        event_id: c.eventId,
        event_state: active ? 2 : 0,
        start_time: new Date(c.start * 1000).toISOString(),
        end_time: new Date(c.end * 1000).toISOString(),
        start_timestamp: c.start,
        end_timestamp: c.end
      }
    ],
    cdns: c.cdn ? [{ event_id: c.eventId, lanuage: 'default', cdn_type: 0, url: c.cdn }] : [],
    entries: [],
    entrances: [
      {
        event_id: c.eventId,
        entrance_id: c.entranceId,
        start_timestamp: c.start,
        end_timestamp: c.end,
        display: c.display,
        is_open: c.isOpen,
        cdn: c.cdn,
        go_pos: 0,
        sub_go_pos: ''
      }
    ],
    movies: []
  };
}

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const result = build(account);
  if (ctx.logger) {
    const e = result.entrances[0];
    ctx.logger.info(`[GetLimitedEventOpenInfo] uid=${account.uid} event=${e.event_id} entrance=${e.entrance_id} display=${e.display} open=${e.is_open}`);
  }
  return result;
}

module.exports = {
  endpoint: 'GetLimitedEventOpenInfo',
  reqType: null,
  resType: 'CSGetLimitedEventOpenInfoRes',
  handler
};
