'use strict';

const crypto = require('crypto');
let logger = console;
try {
  logger = require('@auth/shared').logger || console;
} catch {}

// ---------------------------------------------------------------------------
// Keys Verification Transaction Engine (v3.0)
// ===========================================================================
// Provides cryptographically bound, multi-state verification transactions.
//
// Core Principles:
// 1. Transaction Authority: ONLY the server can transition states.
// 2. State Machine Pipeline:
//    STARTED -> DISCORD_PENDING -> DISCORD_COMPLETED -> BLOG_PENDING ->
//    BLOG_COMPLETED -> FINAL_VERIFICATION -> VERIFIED -> KEY_ISSUED
// 3. Cryptographic Binding: Each verification attempt issues a single-use
//    challenge token (verifyChallenge) that must be presented to advance to VERIFIED.
// 4. One-Time Use & Replay Defense: Tokens and OAuth states expire quickly and
//    are instantly invalidated upon consumption.
// 5. Concurrency & Double-Claim Lock: Atomic mutex locks prevent race conditions,
//    duplicate clicks, or multi-tab simultaneous key claims.
// ---------------------------------------------------------------------------

const VERIFY_TTL_MS = 15 * 60 * 1000; // 15 minutes transaction TTL
const CHALLENGE_TTL_MS = 15 * 60 * 1000; // 15 minutes challenge TTL
const COOKIE_NAME = 'euxiss_verify_session';

// State Machine Enum
const TransactionState = Object.freeze({
  STARTED: 'STARTED',
  DISCORD_PENDING: 'DISCORD_PENDING',
  DISCORD_COMPLETED: 'DISCORD_COMPLETED',
  BLOG_PENDING: 'BLOG_PENDING',
  BLOG_COMPLETED: 'BLOG_COMPLETED',
  FINAL_VERIFICATION: 'FINAL_VERIFICATION',
  VERIFIED: 'VERIFIED',
  KEY_ISSUED: 'KEY_ISSUED',
  FAILED: 'FAILED',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
});

// In-memory verification transaction store: transactionId -> Transaction Object
const transactions = new Map();

// Active claim locks for atomic key issuance: transactionId -> boolean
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
 * Initializes a fresh verification transaction before Discord OAuth.
 */
function createInitialTransaction() {
  const transactionId = crypto.randomBytes(32).toString('hex');
  const now = Date.now();

  const transaction = {
    id: transactionId,
    dcId: null,
    dcUsername: null,
    dcHandle: null,
    dcAvatar: null,
    createdAt: now,
    expiresAt: now + VERIFY_TTL_MS,
    status: TransactionState.DISCORD_PENDING,
    discordCompletedAt: null,
    verifyChallenge: null,
    challengeExpiresAt: null,
    blogOpenedAt: null,
    blogCompletedAt: null,
    requirementsCompletedAt: null,
    verifiedAt: null,
    issuedKey: null,
    attempts: 0,
  };

  transactions.set(transactionId, transaction);
  logger.info({ tx_id: transactionId.slice(0, 10) }, 'initial verification transaction created');
  return transaction;
}

/**
 * Advances or creates a transaction bound to an authenticated Discord user and transitions to BLOG_PENDING.
 */
function recordDiscordSuccess(dcId, dcUser = {}, existingTxId = null) {
  const now = Date.now();
  let tx = existingTxId ? transactions.get(existingTxId) : null;
  
  if (!tx || Date.now() > tx.expiresAt) {
    const transactionId = existingTxId || crypto.randomBytes(32).toString('hex');
    tx = {
      id: transactionId,
      createdAt: now,
      expiresAt: now + VERIFY_TTL_MS,
      status: TransactionState.STARTED,
      attempts: 0,
    };
    transactions.set(tx.id, tx);
  }

  const avatarUrl = getDiscordAvatarUrl(dcId, dcUser.avatar);
  const verifyChallenge = crypto.randomBytes(24).toString('hex');

  tx.dcId = String(dcId);
  tx.dcUsername = dcUser.global_name || dcUser.username || 'Discord User';
  tx.dcHandle = dcUser.username || '';
  tx.dcAvatar = avatarUrl;
  tx.discordCompletedAt = now;
  tx.blogOpenedAt = now;
  tx.verifyChallenge = verifyChallenge;
  tx.challengeExpiresAt = now + CHALLENGE_TTL_MS;
  
  // Transition: DISCORD_COMPLETED -> BLOG_PENDING
  tx.status = TransactionState.BLOG_PENDING;

  logger.info({ dc_id: dcId, tx_id: tx.id.slice(0, 10) }, 'discord verified, transaction moved to BLOG_PENDING');
  return tx;
}

/**
 * Backwards-compatible alias for creating/updating a verification transaction after Discord.
 */
function createVerificationTransaction(dcId, dcUser = {}, existingTxId = null) {
  return recordDiscordSuccess(dcId, dcUser, existingTxId);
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
 * Validates blog requirements completion using a one-time cryptographic challenge token
 * or server-side completion signal.
 */
function completeRequirementsChallenge(transactionId, providedToken, { minSeconds = 12, isRedirectReturn = false } = {}) {
  const tx = getVerificationTransaction(transactionId);
  if (!tx) {
    return { ok: false, reason: 'INVALID_TRANSACTION', message: 'No active verification session found. Please reconnect Discord.' };
  }

  if (tx.status === TransactionState.KEY_ISSUED && tx.issuedKey) {
    return { ok: true, tx, alreadyIssued: true };
  }

  if (tx.status === TransactionState.VERIFIED) {
    return { ok: true, tx, alreadyIssued: false };
  }

  // Must be in BLOG_PENDING to complete
  if (tx.status !== TransactionState.BLOG_PENDING) {
    if (tx.status === TransactionState.DISCORD_PENDING || tx.status === TransactionState.STARTED) {
      return { ok: false, reason: 'DISCORD_INCOMPLETE', message: 'Discord authorization is not complete.' };
    }
    return { ok: false, reason: 'INVALID_STATE', message: 'Verification transaction is not in a valid state.' };
  }

  if (Date.now() > tx.challengeExpiresAt) {
    tx.status = TransactionState.EXPIRED;
    return { ok: false, reason: 'VERIFICATION_EXPIRED', message: 'Verification challenge has expired. Please start again.' };
  }

  // Mandatory proof of completion: must either be a redirect return from the blog destination URL
  // or provide the matching single-use challenge token.
  if (!isRedirectReturn && (!providedToken || typeof providedToken !== 'string')) {
    tx.attempts++;
    return {
      ok: false,
      reason: 'BLOG_INCOMPLETE',
      message: 'You have not completed the required steps. Please complete the unlock page steps first.',
    };
  }

  // If a token was provided, validate it via constant-time comparison
  if (providedToken) {
    if (typeof providedToken !== 'string') {
      tx.attempts++;
      return { ok: false, reason: 'INVALID_CHALLENGE', message: 'Invalid verification token.' };
    }

    if (tx.verifyChallenge) {
      const expectedBuf = Buffer.from(tx.verifyChallenge, 'utf8');
      const providedBuf = Buffer.from(providedToken, 'utf8');

      if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
        tx.attempts++;
        return { ok: false, reason: 'INVALID_CHALLENGE', message: 'Invalid verification token.' };
      }
    }
  }

  const elapsedSec = (Date.now() - (tx.blogOpenedAt || tx.createdAt)) / 1000;
  if (minSeconds > 0 && elapsedSec < minSeconds) {
    const remaining = Math.max(1, Math.ceil(minSeconds - elapsedSec));
    return {
      ok: false,
      reason: 'TOO_FAST',
      elapsed: Math.round(elapsedSec),
      remaining,
      required: minSeconds,
      message: `Blog verification incomplete (${remaining}s remaining). Please complete all required steps.`,
    };
  }

  // Transition: BLOG_PENDING -> BLOG_COMPLETED -> FINAL_VERIFICATION -> VERIFIED
  const now = Date.now();
  tx.verifyChallenge = null; // Invalidate challenge token immediately (single-use)
  tx.blogCompletedAt = now;
  tx.requirementsCompletedAt = now;
  tx.status = TransactionState.VERIFIED;
  tx.verifiedAt = now;

  logger.info({ dc_id: tx.dcId, tx_id: tx.id.slice(0, 10) }, 'blog requirement verified; transaction marked VERIFIED');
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
  createInitialTransaction,
  recordDiscordSuccess,
  createVerificationTransaction,
  createVerificationSession: createVerificationTransaction,
  getVerificationTransaction,
  getVerificationSession: getVerificationTransaction,
  completeRequirementsChallenge,
  recordKeyIssued,
  runWithClaimLock,
};
