'use strict';

const crypto = require('crypto');

// ---------------------------------------------------------------------------
// Keys Verification Store
// Manages the secure verification workflow before access keys are issued.
// No key is ever created or stored upfront. A session token is stored in an
// HTTP-only cookie while the user completes the blog/shortlink steps.
// ---------------------------------------------------------------------------

const VERIFY_TTL_MS = 15 * 60 * 1000; // 15 minutes
const COOKIE_NAME = 'euxiss_verify_session';

const sessions = new Map();

function buildVerifyCookie(sessionId, secure) {
  const maxAge = VERIFY_TTL_MS / 1000;
  const flags = `Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`;
  return `${COOKIE_NAME}=${sessionId}; ${flags}`;
}

function extractVerifySessionId(req) {
  if (!req || !req.headers) return null;
  const cookies = req.headers.cookie || '';
  const match = cookies.split(';')
    .map(c => c.trim())
    .find(c => c.startsWith(`${COOKIE_NAME}=`));
  if (!match) return null;
  return match.split('=')[1]?.trim() || null;
}

function createVerificationSession(dcId, dcUser = {}) {
  const sessionId = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const session = {
    sessionId,
    dcId,
    dcUsername: dcUser.username || dcUser.global_name || 'Discord User',
    dcAvatar: dcUser.avatar
      ? `https://cdn.discordapp.com/avatars/${dcId}/${dcUser.avatar}.png`
      : 'https://cdn.discordapp.com/embed/avatars/0.png',
    createdAt: now,
    expiresAt: now + VERIFY_TTL_MS,
    status: 'pending', // 'pending' | 'verified' | 'claimed'
    issuedKey: null,
    verifiedAt: null,
  };
  sessions.set(sessionId, session);
  return session;
}

function getVerificationSession(sessionId) {
  if (!sessionId) return null;
  const session = sessions.get(sessionId);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(sessionId);
    return null;
  }
  return session;
}

function verifySession(sessionId, { minSeconds = 15 } = {}) {
  const session = getVerificationSession(sessionId);
  if (!session) {
    return { ok: false, reason: 'no_session', message: 'No active verification session found. Please reconnect Discord.' };
  }

  // If already claimed, return the issued key directly
  if (session.status === 'claimed' && session.issuedKey) {
    return { ok: true, session, alreadyClaimed: true };
  }

  const elapsedSec = (Date.now() - session.createdAt) / 1000;
  if (elapsedSec < minSeconds) {
    const remaining = Math.max(1, Math.ceil(minSeconds - elapsedSec));
    return {
      ok: false,
      reason: 'too_fast',
      elapsed: Math.round(elapsedSec),
      remaining,
      required: minSeconds,
      message: `Verification incomplete. You must complete the blog/link steps. (${remaining}s remaining)`,
    };
  }

  session.status = 'verified';
  session.verifiedAt = Date.now();
  return { ok: true, session };
}

function markSessionClaimed(sessionId, key) {
  const session = getVerificationSession(sessionId);
  if (!session) return null;
  session.status = 'claimed';
  session.issuedKey = key;
  return session;
}

// Periodic cleanup of expired sessions
setInterval(() => {
  const now = Date.now();
  for (const [id, s] of sessions) {
    if (now > s.expiresAt) sessions.delete(id);
  }
}, 60_000).unref();

module.exports = {
  VERIFY_TTL_MS,
  COOKIE_NAME,
  buildVerifyCookie,
  extractVerifySessionId,
  createVerificationSession,
  getVerificationSession,
  verifySession,
  markSessionClaimed,
};
