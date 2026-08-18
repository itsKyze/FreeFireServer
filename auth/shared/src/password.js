'use strict';

const crypto = require('crypto');

// Password hashing for web-registered accounts. Uses scrypt with a per-user
// random salt. The stored format is versioned:
//   scrypt$<N>$<r>$<p>$<saltB64>$<hashB64>
// so the parameters can be upgraded later without breaking existing rows.

const N = 16384;      // CPU/memory cost
const r = 8;          // block size
const p = 1;          // parallelization
const KEYLEN = 64;
const SALT_BYTES = 16;

function base64(buf) {
  return buf.toString('base64');
}

function generateSalt() {
  return crypto.randomBytes(SALT_BYTES);
}

function hashPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('password must be a non-empty string');
  }
  const salt = generateSalt();
  const derived = crypto.scryptSync(password, salt, KEYLEN, { N, r, p });
  return `scrypt$${N}$${r}$${p}$${base64(salt)}$${base64(derived)}`;
}

function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !stored.startsWith('scrypt$')) return false;
  const parts = stored.split('$');
  if (parts.length !== 6) return false;
  const [, costN, costR, costP, saltB64, hashB64] = parts;
  const n = parseInt(costN, 10);
  const rr = parseInt(costR, 10);
  const pp = parseInt(costP, 10);
  if (!Number.isFinite(n) || !Number.isFinite(rr) || !Number.isFinite(pp)) return false;
  try {
    const salt = Buffer.from(saltB64, 'base64');
    const expected = Buffer.from(hashB64, 'base64');
    const derived = crypto.scryptSync(String(password), salt, expected.length, { N: n, r: rr, p: pp });
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

module.exports = { hashPassword, verifyPassword };
