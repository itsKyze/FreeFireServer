'use strict';

const crypto = require('crypto');

let logger = console;
let auditLog = null;
try {
  const shared = require('@auth/shared');
  logger = shared.logger || console;
  auditLog = shared.auditLog;
} catch {
  try {
    const shared = require('../../shared/src');
    logger = shared.logger || console;
    auditLog = shared.auditLog;
  } catch {}
}

// Key generation for the /keys page. After a Discord OAuth login, we mint a
// single-use access key owned by that Discord account, store it, and hand it
// back so the browser can surface it and guide the user to /register.
//
// The key format is a URL-safe random token that is hard to guess but easy to
// copy/paste: 32 chars from a URL-safe alphabet.

const KEY_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const KEY_LENGTH = 32;

function generateKey() {
  let out = '';
  for (let i = 0; i < KEY_LENGTH; i++) {
    out += KEY_ALPHABET[crypto.randomInt(0, KEY_ALPHABET.length)];
  }
  return out;
}

// Generate + persist a new key owned by a Discord user. Returns the key string.
async function issueKey(keys, { dcId, log } = {}) {
  const flowLog = log || logger;
  const key = generateKey();
  await keys.insertKey({ key, owner_dc_id: dcId || null });
  flowLog.info({ dc_id: dcId, key: key.slice(0, 6) + '…' }, 'access key issued');
  if (auditLog && typeof auditLog.keyIssue === 'function') {
    auditLog.keyIssue(null, { dcId, meta: { key_prefix: key.slice(0, 6) } });
  }
  return key;
}

module.exports = { issueKey, generateKey };