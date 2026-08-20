'use strict';

const crypto = require('crypto');

// ---------------------------------------------------------------------------
// Access-key claim store.  The key is NEVER sent to the browser.  A short-lived,
// single-use claim token is minted and stored here; the browser only gets the
// opaque token in a cookie.  /api/keys/redeem validates the token and returns
// the key exactly once.
// ---------------------------------------------------------------------------
const CLAIM_TTL_MS = 10 * 60 * 1000; // 10 minutes

const claimStore = new Map();

function createClaimToken(key, dcId) {
  const token = crypto.randomBytes(32).toString('hex');
  claimStore.set(token, { key, dcId, expiresAt: Date.now() + CLAIM_TTL_MS });
  return token;
}

function redeemClaimToken(token) {
  const claim = claimStore.get(token);
  if (!claim) return null;
  claimStore.delete(token); // single-use
  if (Date.now() > claim.expiresAt) return null; // expired
  return claim;
}

// Sweep expired claims every 60 s so the map doesn't leak.
setInterval(() => {
  const now = Date.now();
  for (const [t, c] of claimStore) {
    if (now > c.expiresAt) claimStore.delete(t);
  }
}, 60_000);

module.exports = { createClaimToken, redeemClaimToken, CLAIM_TTL_MS };
