'use strict';

/**
 * HTTP request replay guard. Keeps a short-lived, size-bounded set of recently
 * seen request signatures (endpoint + exact transport body) and reports a repeat
 * within the window as a replay.
 *
 * CRITICAL PROTECTION: Read-only query endpoints (Get*, Query*, Fetch*, etc.),
 * login/presence handshakes, and telemetry are safely excluded so normal in-game
 * navigation (reloading profile, backpack, friend list, shop info) never gets
 * blocked with false-positive 409 errors.
 */

const crypto = require('crypto');
const config = require('../../config/default');

const R = (config.security && config.security.replay) || {};
const WINDOW = R.windowMs || 30000;
const MAX = R.max || 100000;

// Read-only prefixes never affected by replay protection
const EXCLUDE_PREFIXES = ['Get', 'Query', 'Fetch', 'Read', 'List', 'Check', 'Search', 'LoginGet', 'HeartBeat', 'Ping'];

// Explicitly excluded telemetry, login, and info endpoints
const EXCLUDE_SET = new Set([
  'LogEvent',
  'NetworkLogEvent',
  'LogNetworkStat',
  'ReportDeviceMetrics',
  'ClientPerformanceLog',
  'GameLog',
  'MajorLogin',
  'Login',
  'PlatformLogin',
  'MajorRegister',
  'QuickLogin',
  'GuestLogin',
  'GetLoginData',
  'LoginGetProfile',
  ...(R.exclude || [])
]);

// sig -> expiry(ms). Because the window is constant, insertion order == expiry
// order, so we can sweep expired entries from the front of the Map cheaply.
const seen = new Map();
let lastSweep = 0;

function sweep(now) {
  for (const [k, exp] of seen) {
    if (exp <= now) seen.delete(k);
    else break; // front-to-back is oldest-to-newest; stop at the first live entry
  }
  // Hard cap: evict oldest
  while (seen.size > MAX) {
    const k = seen.keys().next().value;
    if (k === undefined) break;
    seen.delete(k);
  }
}

function isExcludedEndpoint(endpoint) {
  if (!endpoint) return true;
  if (EXCLUDE_SET.has(endpoint)) return true;
  for (const prefix of EXCLUDE_PREFIXES) {
    if (endpoint.startsWith(prefix)) return true;
  }
  return false;
}

// True if (endpoint, body) was seen within the window -> this is a replay. A
// fresh request is recorded and returns false. Excluded / empty / disabled -> false.
function isReplay(endpoint, body) {
  const isEnabled = config.security && config.security.replay && config.security.replay.enabled;
  if (!isEnabled) return false;
  if (!body || !body.length) return false;
  if (isExcludedEndpoint(endpoint)) return false;

  const now = Date.now();
  if (now - lastSweep > 1000) { sweep(now); lastSweep = now; }

  const sig = crypto.createHash('sha256').update(endpoint).update('\0').update(body).digest('hex');
  const exp = seen.get(sig);
  if (exp !== undefined) {
    if (exp > now) return true;   // still within the window -> replay
    seen.delete(sig);            // expired -> drop so re-insert restores order
  }
  seen.set(sig, now + WINDOW);
  if (seen.size > MAX) sweep(now);
  return false;
}

module.exports = {
  isReplay,
  get enabled() {
    return !!(config.security && config.security.replay && config.security.replay.enabled);
  }
};
