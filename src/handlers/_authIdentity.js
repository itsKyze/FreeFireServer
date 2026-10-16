'use strict';

const player = require('../db/player');
const authStore = require('../db/authStore');

/**
 * Resolve the game's platform identity from the auth token issued by AUTH.
 *
 * The 1.69.1 LoginReq carries the browser/VK-issued value as login_token (29).
 * AUTH stores that value as guests.access_token. It is authoritative when it
 * resolves successfully; open_id remains a backwards-compatible fallback.
 */
async function resolveOpenId(reqObj, explicitToken) {
  const req = reqObj || {};
  const token = String(explicitToken || req.login_token || req.access_token || '').trim();

  if (token && authStore.isEnabled()) {
    try {
      const guest = await authStore.guestByAccessToken(token);
      if (guest && guest.open_id) {
        return String(guest.open_id);
      }
    } catch (_) {
      // authStore deliberately fails open for transient DB errors. Fall back to
      // the protocol-provided open_id so legacy/dev login is not broken.
    }
  }

  return player.deriveOpenId(req);
}

module.exports = { resolveOpenId };
