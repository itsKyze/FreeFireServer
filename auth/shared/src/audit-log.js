'use strict';

// Shared audit-log service.
//
// Wraps the audit_log repository (PG) or falls back to logger-only when the
// repository is not initialised yet (e.g. connect-server, or startup before
// DB is ready).
//
// Usage — call init() once at bootstrap with the repo handle:
//   const auditLog = require('@auth/shared').auditLog;
//   auditLog.init(createAuditLogRepoPg({ pool, schema }));
//
// Then anywhere:
//   await auditLog.login(req, { openId, uid });
//   await auditLog.register(req, { openId, uid, username });
//   await auditLog.keyIssue(req, { openId, uid, dcId });
//   await auditLog.passwordReset(req, { openId, uid });
//   await auditLog.tokenRefresh(req, { openId, uid });
//   await auditLog.ban(req, { openId, uid, reason });
//   await auditLog.loginFailed(req, { reason, identifier });

let _repo = null;
let _logger = null;

function init(repo, log) {
  _repo   = repo;
  _logger = log || null;
}

function _log() {
  if (_logger) return _logger;
  try { return require('./logger').logger; } catch { return console; }
}

/**
 * Low-level append. All helpers delegate here.
 * @param {string} event
 * @param {import('express').Request} req
 * @param {object} payload — { openId?, uid?, meta? }
 */
async function append(event, req, { openId = null, uid = null, meta = null } = {}) {
  const ip        = req ? (req.ip || null) : null;
  const userAgent = req ? (req.get ? req.get('User-Agent') : null) : null;

  // Always log to the structured logger so events are visible in stdout even
  // if the DB is unavailable.
  _log().info({ event, open_id: openId, uid, ip }, `audit: ${event}`);

  if (_repo) {
    await _repo.append({ event, openId, uid, ip, userAgent, meta });
  }
}

// ─── Convenience helpers ─────────────────────────────────────────────────────

function login(req, { openId, uid, method = 'discord' } = {}) {
  return append('login', req, { openId, uid, meta: { method } });
}

function loginFailed(req, { reason = 'invalid_credentials', identifier = null } = {}) {
  return append('login_failed', req, { meta: { reason, identifier } });
}

function register(req, { openId, uid, username = null } = {}) {
  return append('register', req, { openId, uid, meta: { username } });
}

function keyIssue(req, { openId, uid, dcId = null } = {}) {
  return append('key_issue', req, { openId, uid, meta: { dc_id: dcId } });
}

function passwordReset(req, { openId, uid } = {}) {
  return append('password_reset', req, { openId, uid });
}

function tokenRefresh(req, { openId, uid } = {}) {
  return append('token_refresh', req, { openId, uid });
}

function ban(req, { openId, uid, reason = null } = {}) {
  return append('ban', req, { openId, uid, meta: { reason } });
}

function logout(req, { openId, uid } = {}) {
  return append('logout', req, { openId, uid });
}

module.exports = {
  init,
  append,
  login,
  loginFailed,
  register,
  keyIssue,
  passwordReset,
  tokenRefresh,
  ban,
  logout,
};
