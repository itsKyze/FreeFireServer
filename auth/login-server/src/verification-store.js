'use strict';

const crypto = require('crypto');

// ---------------------------------------------------------------------------
// Keys Verification Store
// Manages the secure verification workflow before access keys are issued.
// No key is ever created upfront.
// A session is ONLY verified when the user returns via the completed redirect
// (/keys/verify or /keys/complete) AND minimum elapsed time has passed.
// ---------------------------------------------------------------------------

const VERIFY_TTL_MS = 15 * 60 * 1000; // 15 minutes
const COOKIE_NAME = 'euxiss_verify_session';

const sessions = new Map();

function getDiscordAvatarUrl(dcId, avatarHash) {
  if (avatarHash) {
    const ext = avatarHash.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${dcId}/${avatarHash}.${ext}?size=128`;
  }
  try {
    const defaultIndex = Number((BigInt(dcId) >> 22n) % 6n);
    return `https://cdn.discordapp.com/embed/avatars/${defaultIndex}.png`;
  } catch {
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  }
}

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
  const avatarUrl = getDiscordAvatarUrl(dcId, dcUser.avatar);

  const session = {
    sessionId,
    dcId,
    dcUsername: dcUser.global_name || dcUser.username || 'Discord User',
    dcHandle: dcUser.username || '',
    dcAvatar: avatarUrl,
    createdAt: now,
    expiresAt: now + VERIFY_TTL_MS,
    status: 'pending', // 'pending' | 'verified' | 'claimed'
    issuedKey: null,
    verifiedAt: null,
    routeCompleted: false, // set to true ONLY when user hits /keys/verify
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

// Complete verification ONLY when user arrived via completed destination or valid code
function verifySessionCompletion(sessionId, { minSeconds = 15, isCompleteRoute = false, code = '' } = {}) {
  const session = getVerificationSession(sessionId);
  if (!session) {
    return { ok: false, reason: 'no_session', message: 'No active verification session found. Please reconnect Discord.' };
  }

  // If already claimed, return the issued key directly
  if (session.status === 'claimed' && session.issuedKey) {
    return { ok: true, session, alreadyClaimed: true };
  }

  // Must arrive from the completed route or provide valid code
  if (!isCompleteRoute && !code) {
    return {
      ok: false,
      reason: 'not_completed',
      message: 'You have not completed the blog / link steps yet. Please visit the link to complete verification.',
    };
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
      message: `Verification incomplete (${remaining}s remaining). You must complete all steps on the link.`,
    };
  }

  session.status = 'verified';
  session.verifiedAt = Date.now();
  return { ok: true, session };
}

// Mark the session as having completed the verify route (user arrived at /keys/verify)
function markRouteCompleted(sessionId) {
  const session = getVerificationSession(sessionId);
  if (!session) return null;
  session.routeCompleted = true;
  return session;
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
  getDiscordAvatarUrl,
  buildVerifyCookie,
  extractVerifySessionId,
  createVerificationSession,
  getVerificationSession,
  verifySessionCompletion,
  markRouteCompleted,
  markSessionClaimed,
};
