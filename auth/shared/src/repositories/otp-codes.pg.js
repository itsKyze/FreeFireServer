'use strict';

// PostgreSQL repository for the otp_codes table.
// Replaces the two in-process Maps (emailOtps, passwordResets) in api.js.
// OTP codes survive server restarts and work correctly across replicas.
//
// purpose: 'otp'   — email verification during registration
//          'reset' — password reset codes

const OTP_TTL_MS   = 10 * 60 * 1000; // 10 minutes
const RESET_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

function createOtpCodesRepoPg({ pool, schema }) {
  const T = `${schema}.otp_codes`;

  /**
   * Upsert an OTP code for an email+purpose pair.
   * Replaces any existing (unexpired) code so re-sends work cleanly.
   */
  async function set(email, purpose, code) {
    const ttl = purpose === 'reset' ? RESET_TTL_MS : OTP_TTL_MS;
    const expiresAt = new Date(Date.now() + ttl);

    // Delete any existing code for this email+purpose before inserting so
    // there is never more than one active code per slot.
    await pool.query(
      `DELETE FROM ${T} WHERE LOWER(email) = LOWER($1) AND purpose = $2`,
      [email, purpose]
    );
    await pool.query(
      `INSERT INTO ${T} (email, purpose, code, attempts, expires_at)
       VALUES (LOWER($1), $2, $3, 0, $4)`,
      [email, purpose, code, expiresAt]
    );
  }

  /**
   * Retrieve an active (unexpired) OTP entry.
   * Returns { id, email, purpose, code, attempts, expiresAt } or null.
   */
  async function get(email, purpose) {
    const { rows } = await pool.query(
      `SELECT id, email, purpose, code, attempts, expires_at
         FROM ${T}
        WHERE LOWER(email) = LOWER($1) AND purpose = $2 AND expires_at > now()
        ORDER BY created_at DESC
        LIMIT 1`,
      [email, purpose]
    );
    if (!rows[0]) return null;
    return {
      id:        rows[0].id,
      email:     rows[0].email,
      purpose:   rows[0].purpose,
      code:      rows[0].code,
      attempts:  Number(rows[0].attempts),
      expiresAt: new Date(rows[0].expires_at).getTime(),
    };
  }

  /**
   * Increment the attempt counter for an existing OTP entry.
   * Returns the new attempt count.
   */
  async function incrementAttempts(email, purpose) {
    const { rows } = await pool.query(
      `UPDATE ${T}
          SET attempts = attempts + 1
        WHERE LOWER(email) = LOWER($1) AND purpose = $2 AND expires_at > now()
        RETURNING attempts`,
      [email, purpose]
    );
    return rows[0] ? Number(rows[0].attempts) : MAX_ATTEMPTS;
  }

  /**
   * Delete (consume) an OTP code after successful verification.
   */
  async function consume(email, purpose) {
    await pool.query(
      `DELETE FROM ${T} WHERE LOWER(email) = LOWER($1) AND purpose = $2`,
      [email, purpose]
    );
  }

  /**
   * Check whether an active OTP exists for this email+purpose.
   */
  async function has(email, purpose) {
    const entry = await get(email, purpose);
    return entry !== null;
  }

  return { set, get, has, incrementAttempts, consume, OTP_TTL_MS, RESET_TTL_MS, MAX_ATTEMPTS };
}

// Fallback in-memory implementation for the Mongo backend.
// Matches the same interface so api.js stays backend-agnostic.
function createOtpCodesRepoMemory() {
  const otpStore   = new Map();
  const resetStore = new Map();

  function _storeFor(purpose) { return purpose === 'reset' ? resetStore : otpStore; }

  function set(email, purpose, code) {
    const ttl = purpose === 'reset' ? RESET_TTL_MS : OTP_TTL_MS;
    _storeFor(purpose).set(email.toLowerCase(), { code, expiresAt: Date.now() + ttl, attempts: 0 });
  }

  function get(email, purpose) {
    const entry = _storeFor(purpose).get(email.toLowerCase());
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) { _storeFor(purpose).delete(email.toLowerCase()); return null; }
    return { email, purpose, code: entry.code, attempts: entry.attempts, expiresAt: entry.expiresAt };
  }

  function has(email, purpose) { return get(email, purpose) !== null; }

  function incrementAttempts(email, purpose) {
    const entry = _storeFor(purpose).get(email.toLowerCase());
    if (!entry) return MAX_ATTEMPTS;
    entry.attempts += 1;
    return entry.attempts;
  }

  function consume(email, purpose) { _storeFor(purpose).delete(email.toLowerCase()); }

  // Periodic cleanup
  const interval = setInterval(() => {
    const now = Date.now();
    for (const store of [otpStore, resetStore]) {
      for (const [k, v] of store) { if (now > v.expiresAt) store.delete(k); }
    }
  }, 60_000);
  if (interval.unref) interval.unref();

  return { set, get, has, incrementAttempts, consume, OTP_TTL_MS, RESET_TTL_MS, MAX_ATTEMPTS };
}

module.exports = { createOtpCodesRepoPg, createOtpCodesRepoMemory, OTP_TTL_MS, RESET_TTL_MS, MAX_ATTEMPTS };
