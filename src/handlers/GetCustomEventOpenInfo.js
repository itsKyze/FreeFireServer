'use strict';

const { nowSecs } = require('./_shared');

function normalize(account) {
  const src = account && account.custom_event;
  if (!src || typeof src !== 'object') return {};

  const open = src.open_info || src.openInfo || {};
  const entrances = Array.isArray(src.entrances) ? src.entrances : [];
  const templates = Array.isArray(src.templates) ? src.templates : [];
  const locs = Array.isArray(src.locs) ? src.locs : [];
  const cdns = Array.isArray(src.cdns) ? src.cdns : [];

  return {
    open_info: {
      custom_event_id: Number(open.custom_event_id || 0),
      template_id: Number(open.template_id || 0),
      event_state: Number(open.event_state || 0),
      start_time: String(open.start_time || ''),
      end_time: String(open.end_time || ''),
      start_timestamp: Number(open.start_timestamp || 0),
      end_timestamp: Number(open.end_timestamp || 0),
      cdn_url: String(open.cdn_url || '')
    },
    entrances,
    templates,
    locs,
    cdns
  };
}

function handler(reqObj, ctx) {
  const result = normalize(ctx && ctx.account);
  if (ctx && ctx.logger) ctx.logger.info(`[GetCustomEventOpenInfo] event=${result.open_info ? result.open_info.custom_event_id : 0}`);
  return result;
}

module.exports = {
  endpoint: 'GetCustomEventOpenInfo',
  reqType: null,
  resType: 'CSGetCustomEventOpenInfoRes',
  handler
};
