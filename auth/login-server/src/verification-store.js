'use strict';

const crypto = require('crypto');
let logger = console;
try {
  logger = require('@auth/shared').logger || console;
} catch {}

// ---------------------------------------------------------------------------
// Keys Verification Transaction Engine (v2.0)
// ===========================================================================
// Provides cryptographically bound, multi-state verification transactions.
//
// Core Principles:
// 1. Transaction Authority: ONLY the server can transition states.
// 2. Cryptographic Binding: Each verification attempt issues a single-use
//    challenge token (verifyToken) that must be presented to advance to VERIFIED.
// 3. One-Time Use & Replay Defense: Tokens and OAuth states expire quickly and
//    are instantly invalidated upon consumption.
// 4. Concurrency & Double-Claim Lock: Atomic mutex locks prevent race conditions,
//    duplicate clicks, or multi-tab simultaneous key claims.
// ---------------------------------------------------------------------------

const VERIFY_TTL_MS = 15 * 60 * 1000; // 15 minutes transaction TTL
const CHALLENGE_TTL_MS = 10 * 60 * 1000; // 10 minutes challenge TTL
const COOKIE_NAME = 'euxiss_verify_session';

// State Machine Enum
const TransactionState = Object.freeze({
  STARTED: 'STARTED',
  OAUTH_PENDING: 'OAUTH_PENDING',
  OAUTH_VERIFIED: 'OAUTH_VERIFIED',
  REQUIREMENTS_PENDING: 'REQUIREMENTS_PENDING',
  VERIFIED: 'VERIFIED',
  KEY_ISSUED: 'KEY_ISSUED',
  FAILED: 'FAILED',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
});

// In-memory verification transaction store: transactionId -> Transaction Object
const transactions = new Map();

// Active claim locks for atomic key issuance: transactionId -> Promise
const claimLocks = new Set();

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

function buildVerifyCookie(transactionId, secure) {
  const maxAge = VERIFY_TTL_MS / 1000;
  const flags = `Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`;
  return `${COOKIE_NAME}=${transactionId}; ${flags}`;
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

/**
 * Creates a new verification transaction bound to an authenticated Discord user.
 */
function createVerificationTransaction(dcId, dcUser = {}) {
  const transactionId = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const avatarUrl = getDiscordAvatarUrl(dcId, dcUser.avatar);

  // Generate a cryptographically secure one-time challenge token
  const verifyChallenge = crypto.randomBytes(24).toString('hex');

  const transaction = {
    id: transactionId,
    dcId: String(dcId),
    dcUsername: dcUser.global_name || dcUser.username || 'Discord User',
    dcHandle: dcUser.username || '',
    dcAvatar: avatarUrl,
    createdAt: now,
    expiresAt: now + VERIFY_TTL_MS,
    status: TransactionState.REQUIREMENTS_PENDING,
    verifyChallenge, // Expected secret token to complete verification
    challengeExpiresAt: now + CHALLENGE_TTL_MS,
    requirementsCompletedAt: null,
    verifiedAt: null,
    issuedKey: null,
    attempts: 0,
  };

  transactions.set(transactionId, transaction);
  logger.info({ dc_id: dcId, tx_id: transactionId.slice(0, 10) }, 'verification transaction created');
  return transaction;
}

/**
 * Retrieves an active transaction, ensuring it hasn't expired.
 */
function getVerificationTransaction(transactionId) {
  if (!transactionId) return null;
  const tx = transactions.get(transactionId);
  if (!tx) return null;

  if (Date.now() > tx.expiresAt) {
    tx.status = TransactionState.EXPIRED;
    transactions.delete(transactionId);
    return null;
  }
  return tx;
}

/**
 * Validates requirements completion using a one-time cryptographic challenge token.
 */
function completeRequirementsChallenge(transactionId, providedToken, { minSeconds = 12 } = {}) {
  const tx = getVerificationTransaction(transactionId);
  if (!tx) {
    return { ok: false, reason: 'INVALID_TRANSACTION', message: 'No active verification transaction found.' };
  }

  if (tx.status === TransactionState.KEY_ISSUED && tx.issuedKey) {
    return { ok: true, tx, alreadyIssued: true };
  }

  if (tx.status === TransactionState.VERIFIED) {
    return { ok: true, tx, alreadyIssued: false };
  }

  if (tx.status !== TransactionState.REQUIREMENTS_PENDING) {
    return { ok: false, reason: 'INVALID_STATE', message: 'Verification transaction is not in a valid state.' };
  }

  if (Date.now() > tx.challengeExpiresAt) {
    tx.status = TransactionState.EXPIRED;
    return { ok: false, reason: 'VERIFICATION_EXPIRED', message: 'Verification challenge has expired. Please start again.' };
  }

  // Constant-time comparison of the challenge token to prevent timing attacks
  if (!providedToken || typeof providedToken !== 'string') {
    tx.attempts++;
    return { ok: false, reason: 'INVALID_CHALLENGE', message: 'Invalid verification token.' };
  }

  const expectedBuf = Buffer.from(tx.verifyChallenge, 'utf8');
  const providedBuf = Buffer.from(providedToken, 'utf8');

  if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
    tx.attempts++;
    return { ok: false, reason: 'INVALID_CHALLENGE', message: 'Invalid verification token.' };
  }

  const elapsedSec = (Date.now() - tx.createdAt) / 1000;
  if (elapsedSec < minSeconds) {
    const remaining = Math.max(1, Math.ceil(minSeconds - elapsedSec));
    return {
      ok: false,
      reason: 'TOO_FAST',
      elapsed: Math.round(elapsedSec),
      remaining,
      required: minSeconds,
      message: `Verification steps are still in progress (${remaining}s remaining).`,
    };
  }

  // Successfully verified! Invalidate the challenge token immediately
  tx.verifyChallenge = null;
  tx.requirementsCompletedAt = Date.now();
  tx.status = TransactionState.VERIFIED;
  tx.verifiedAt = Date.now();

  logger.info({ dc_id: tx.dcId, tx_id: tx.id.slice(0, 10) }, 'requirements challenge verified successfully');
  return { ok: true, tx };
}

/**
 * Atomically marks the transaction as KEY_ISSUED and stores the minted key.
 */
function recordKeyIssued(transactionId, key) {
  const tx = getVerificationTransaction(transactionId);
  if (!tx) return null;

  tx.status = TransactionState.KEY_ISSUED;
  tx.issuedKey = key;
  return tx;
}

/**
 * Executes an atomic claim action protected by transaction mutex lock.
 */
async function runWithClaimLock(transactionId, fn) {
  if (claimLocks.has(transactionId)) {
    throw new Error('CONCURRENT_CLAIM_IN_PROGRESS');
  }
  claimLocks.add(transactionId);
  try {
    return await fn();
  } finally {
    claimLocks.delete(transactionId);
  }
}

// Periodic cleanup of expired transactions
setInterval(() => {
  const now = Date.now();
  for (const [id, tx] of transactions.entries()) {
    if (now > tx.expiresAt) transactions.delete(id);
  }
}, 60_000).unref();

module.exports = {
  VERIFY_TTL_MS,
  CHALLENGE_TTL_MS,
  COOKIE_NAME,
  TransactionState,
  getDiscordAvatarUrl,
  buildVerifyCookie,
  extractVerifySessionId,
  createVerificationTransaction,
  createVerificationSession: createVerificationTransaction,
  getVerificationTransaction,
  getVerificationSession: getVerificationTransaction,
  completeRequirementsChallenge,
  recordKeyIssued,
  runWithClaimLock,
};
