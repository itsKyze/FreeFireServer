/**
 * GetLimitedEventEntrances
 *
 * There is no separate CSGetLimitedEventEntrancesRes in the supplied 1.69.1
 * proto. The only protobuf container that defines BigEvent entrances is
 * CSGetLimitedEventOpenInfoRes. Therefore this handler uses that exact proto
 * type and populates field #4 (entrances).
 */
'use strict';

const { requireAccount, nowSecs } = require('./_shared');

const DEFAULT_EVENT_ID = 21; // COW.EventID_EventID_HURRICANEB
const DEFAULT_ENTRANCE_ID = 21;
const EVENT_DURATION = 365 * 24 * 60 * 60;

function n(v, d) {
  const x = Number(v);
  return Number.isFinite(x) ? x : d;
}

function entrance(account) {
  const src = account && (account.limited_event || account.big_event || account.event);
  const obj = src && typeof src === 'object' ? src : {};
  const now = nowSecs();
  const start = n(obj.start_timestamp || obj.startTimestamp, now - 60);
  const end = n(obj.end_timestamp || obj.endTimestamp, now + EVENT_DURATION);

  return {
    event_id: n(obj.event_id || obj.eventId, DEFAULT_EVENT_ID),
    entrance_id: n(obj.entrance_id || obj.entranceId, DEFAULT_ENTRANCE_ID),
    start_timestamp: start,
    end_timestamp: end,
    display: obj.display === undefined ? true : !!obj.display,
    is_open: obj.is_open === undefined ? true : !!obj.is_open,
    cdn: String(obj.cdn || ''),
    go_pos: n(obj.go_pos || obj.goPos, 0),
    sub_go_pos: String(obj.sub_go_pos || obj.subGoPos || '')
  };
}

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const e = entrance(account);
  if (ctx.logger) ctx.logger.info(`[GetLimitedEventEntrances] uid=${account.uid} event=${e.event_id} entrance=${e.entrance_id}`);

  return { entrances: [e] };
}

module.exports = {
  endpoint: 'GetLimitedEventEntrances',
  reqType: null,
  resType: 'CSGetLimitedEventOpenInfoRes',
  handler
};
