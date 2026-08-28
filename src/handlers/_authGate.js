'use strict';

// Login/register hardening gate. Centralises the checks the game login endpoints
// run before admitting a client, and turns a rejection into the transport action
// the user asked for (HTTP 403 + optional cross-process TCP kick + force-close).
//
// Every gate is config-driven and OFF/safe by default (see config.auth) so the
// live client — including the deterministic dev guest — keeps working until an
// operator opts in. Decisions look like { status, reason, kick?, forceClose? }.
//
//   const d = await gate.runLoginGate(reqObj, openId);   // version + signature + registration
//   if (d) return gate.reject(ctx, d, uid);              // 403 [+ kick] [+ force-close]
//   ... then, once the account is loaded ...
//   const b = await gate.checkBan(openId, account);
//   if (b) return gate.reject(ctx, b, account.uid);

const config = require('../../config/default');
const logger = require('../logger');
const discordLogger = require('../services/discordLogger');
const authStore = require('../db/authStore');
const { getBus } = require('../bus/instance');
const protos = require('../protocol/protos');

const A = config.auth || {};

// --- individual checks (return a decision, or null when the gate passes) ------

function checkVersion(reqObj) {
  const allowed = A.allowedVersions || [];
  if (!allowed.length) {
    logger.warn(`[gate] no versions allowed, disabling`)
    return null; // gate off
  }
  const v = String((reqObj && reqObj.client_version) || '');
  if (allowed.includes(v)) {
    logger.info(`[gate] client_version '${v}' is allowed`);
    return null;
  }
  return { status: 403, reason: `client_version '${v}' not in allow-list` };
}

function checkSignature(reqObj) {
  const allowed = A.allowedSignatures || [];
  if (!allowed.length) {
    logger.warn(`[gate] no signatures allowed, disabling`)
    return null; // gate off
  }
  const sig = String((reqObj && reqObj.signature_md5) || '');
  if (allowed.includes(sig)) {
    logger.info(`[gate] signature_md5 '${sig}' is allowed`);
    return null;
  }
  // A forged/unknown client build: refuse AND kick + force-close, per spec.
  return { status: 403, reason: `signature_md5 '${sig}' not in allow-list`, kick: true, forceClose: true };
}

// Only accounts provisioned by the auth server (open_id present in auth.guests)
// may join. Fails OPEN on a DB error so a transient auth-DB blip can't lock out
// every login.
async function checkRegistration(openId, loginToken) {
  if (!A.enforceRegistration) return null;
  if (!authStore.isEnabled()) {
    logger.warn('[authgate] AUTH_ENFORCE_REGISTRATION set but auth store is disabled (no DATABASE_URL) — skipping');
    return null;
  }
  if (A.allowGuest && openId === A.guestOpenId) return null; // dev-guest bypass
  try {
    const g = await authStore.guestByOpenId(openId);
    if (!g) return { status: 403, reason: 'open_id not registered on auth server' };
    if (g.renovation === true) return { status: 403, reason: 'account blocked (renovation)', kick: true };
    if (A.enforceLoginToken) {
      const t = String(loginToken || '');
      if (!t || t !== g.access_token) return { status: 403, reason: 'login_token does not match auth server', kick: true };
    }
    return null;
  } catch (e) {
    logger.warn(`[authgate] registration check DB error (fail-open): ${e.message}`);
    return null;
  }
}

// Ban gate: the game store's own flag (state.banned) OR the auth store
// (auth.accounts.banned / authorized=false). Fails open on a DB error.
async function checkBan(openId, account) {
  if (!A.enforceBans) return null;
  const now = Math.floor(Date.now() / 1000);

  if (account && account.banned === true) {
    const reason = String(account.ban_reason_detail || account.ban_reason || '');
    const isFalsePositive = reason.includes('TELEPORT_HACK') || reason.includes('SPEED_HACK') || reason.includes('anticheat') || reason.includes('teleport');
    if (isFalsePositive || (account.unban_time && Number(account.unban_time) > 0 && Number(account.unban_time) <= now)) {
      // Ban period has expired or false positive -> auto unban
      account.banned = false;
      account.ban_reason = 0;
      account.ban_reason_detail = '';
      return null;
    }
    const reasonText = account.ban_reason_detail ? `banned: ${account.ban_reason_detail}` : 'account banned';
    return { status: 403, reason: reasonText, kick: true };
  }

  if (!authStore.isEnabled() || !openId) return null;
  try {
    const a = await authStore.accountByOpenId(openId);
    if (a && (a.banned === true || a.authorized === false)) {
      return { status: 403, reason: a.ban_reason ? `banned: ${a.ban_reason}` : 'account banned', kick: true };
    }
    return null;
  } catch (e) {
    logger.warn(`[authgate] ban check DB error (fail-open): ${e.message}`);
    return null;
  }
}

function checkMaintenance() {
  const isMaintenance = process.env.MAINTENANCE_MODE === 'true' ||
                        process.env.IS_SERVER_OPEN === 'false' ||
                        (config.maintenance && config.maintenance.enabled === true);
  if (isMaintenance) {
    const msg = process.env.MAINTENANCE_ANNOUNCEMENT ||
      (config.maintenance && config.maintenance.announcement) ||
      'The server is currently under maintenance. Please try again later.';
    // Use status 200 so the client correctly parses the maintenance response.
    // kick=false: no TCP kick for maintenance — just block login gracefully.
    return { status: 200, reason: `maintenance: ${msg}`, maintenance: true, maintenanceMsg: msg, kick: false };
  }
  return null;
}

// version + signature + registration, short-circuiting on the first failure.
async function runLoginGate(reqObj, openId) {
  return (
    checkMaintenance() ||
    checkVersion(reqObj) ||
    checkSignature(reqObj) ||
    (await checkRegistration(openId, reqObj && reqObj.login_token))
  );
}

// --- transport actions --------------------------------------------------------

// Best-effort cross-process TCP kick: publish a SessionRevoke on the bus; the
// gateway holding this uid (if any) sends Cmd=11 + closes the socket. No-op when
// the bus is disabled or the client isn't connected anywhere.
function revoke(uid, reason) {
  if (!uid) return;
  try {
    const bus = getBus();
    if (!bus) return;
    bus
      .publishPS('session.revoke', 'SessionRevoke', { account_id: Number(uid), reason: String(reason || 'revoked') })
      .then(() => logger.info(`[authgate] session.revoke published uid=${uid} (${reason})`))
      .catch((e) => logger.warn(`[authgate] revoke publish: ${e.message}`));
  } catch (e) {
    logger.warn(`[authgate] revoke: ${e.message}`);
  }
}

// Apply a rejection decision to the HTTP request: log, optionally kick the
// connected client, respond with the status (default 403, empty body), and —
// when forceClose is set — destroy the socket. Returns undefined so the handler
// can `return gate.reject(...)` (the router sees headersSent and won't re-encode).
function reject(ctx, decision, uid) {
  const status = decision.status || 403;
  logger.warn(`[authgate] ${ctx.endpoint || ''} rejected uid=${uid || '?'}: ${decision.reason} -> ${status}`);
  discordLogger.logEvent({
    event_type: 'AUTH_GATE_REJECTED',
    severity: decision.reason && decision.reason.includes('banned') ? 'CRITICAL' : 'HIGH',
    account_id: uid || 0,
    nickname: 'Unauthenticated/Guest',
    details: { endpoint: ctx.endpoint, reason: decision.reason }
  });
  if (decision.kick) revoke(uid, decision.reason);

  // Maintenance: encode a minimal MajorLoginRes with account_id=0 so that the
  // Free Fire client correctly reads the protobuf response and shows the official
  // maintenance dialog from the ver.php response fields (is_server_open=false +
  // maintenance_announcement). A bare HTTP 503 causes client to show generic network error.
  if (decision.maintenance) {
    const maintenanceMsg = decision.maintenanceMsg || 'Server under maintenance. Please try again later.';
    try {
      const ResType = protos.lookup('MajorLoginRes');
      if (ResType) {
        const msg = ResType.create({ account_id: 0, lock_region: '', server_url: '' });
        const payload = ResType.encode(msg).finish();
        ctx.res.status(200).set('Content-Type', 'application/octet-stream').send(Buffer.from(payload));
      } else {
        // Fallback: send empty 200 so client doesn't show a network error
        ctx.res.status(200).type('text/plain').end();
      }
    } catch (e) {
      logger.warn(`[authgate] maintenance encode failed: ${e.message}`);
      ctx.res.status(200).type('text/plain').end();
    }
    return undefined;
  }

  try {
    ctx.res.status(status).type('text/plain').end();
  } catch (e) {
    logger.warn(`[authgate] reject send failed: ${e.message}`);
  }
  if (decision.forceClose && ctx.res && ctx.res.socket) {
    setTimeout(() => { try { ctx.res.socket.destroy(); } catch (e) { /* ignore */ } }, 50);
  }
  return undefined;
}

module.exports = {
  checkMaintenance,
  checkVersion,
  checkSignature,
  checkRegistration,
  checkBan,
  runLoginGate,
  reject,
  revoke,
};