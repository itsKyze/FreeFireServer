'use strict';

const crypto = require('crypto');

// Minimal HTML escaper for reflecting user-controlled values (handles) into
// the success page. Node has no global `escape`, so define one locally.
function escape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const {
  config,
  logger,
  createRateLimiter,
  asyncHandler,
  generateOpenId,
  nextUid,
  withUidRetry,
  issueTokens,
  refreshAccessToken,
  validateRefreshToken,
  nowSeconds,
  hashPassword,
  verifyPassword,
  buildSignedRequest,
  email: emailService,
  auditLog,
  webhookNotifier,
} = require('@auth/shared');

// fbconnect redirect URL constants (mirrored from login-flow.js)
const GRANTED_SCOPES = 'user_friends%2Cemail%2Copenid%2Cpublic_profile%2Cbasic_info';
const DATA_ACCESS_OFFSET_SECONDS = 5_183_716;

function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function decryptPayload(rawPayload, sessionKey) {
  if (!rawPayload) return {};
  if (typeof rawPayload === 'object') return rawPayload;
  
  if (typeof rawPayload === 'string') {
    // Check if it is encrypted with format iv:ciphertext or iv:ciphertext:nonce
    const parts = rawPayload.split(':');
    if (parts.length >= 2 && sessionKey) {
      try {
        const key = Buffer.from(sessionKey, 'base64');
        const iv = Buffer.from(parts[0], 'base64');
        const ciphertext = Buffer.from(parts[1], 'base64');
        const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
        let decrypted = decipher.update(ciphertext, undefined, 'utf8');
        decrypted += decipher.final('utf8');
        return JSON.parse(decrypted);
      } catch (err) {
        logger.warn({ err: err.message }, 'failed to decrypt AES payload');
      }
    }
    
    try {
      return JSON.parse(rawPayload);
    } catch {
      return { raw: rawPayload };
    }
  }
  return {};
}

function encryptResponse(dataObj, sessionKey) {
  if (!sessionKey) return dataObj;
  try {
    const key = Buffer.from(sessionKey, 'base64');
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    let encrypted = cipher.update(JSON.stringify(dataObj), 'utf8', 'base64');
    encrypted += cipher.final('base64');
    return {
      encrypted: true,
      payload: iv.toString('base64') + ':' + encrypted,
      data: iv.toString('base64') + ':' + encrypted,
    };
  } catch (err) {
    logger.warn({ err: err.message }, 'failed to encrypt response payload');
    return dataObj;
  }
}

module.exports = function registerApiRoutes(app, { guests, accounts, keys, pairings, sessions, otpCodes, redeem }) {
  const renderCompletePage = require('../views/redirect');
  const rateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 60,
    blockMs: 2 * 60_000,
  });

  // ── Health endpoint ────────────────────────────────────────────────────────
  // Used by Docker / load-balancer probes. Returns 200 + uptime stats when the
  // service is ready; 503 if the DB is unreachable (checked via a lightweight
  // SELECT 1 on pg, or a ping on mongo).
  app.get('/api/health', asyncHandler(async (req, res) => {
    let dbOk = true;
    try {
      // guests.currentMaxUid() issues "SELECT MAX(uid) …" — a cheap no-lock read.
      await guests.currentMaxUid();
    } catch {
      dbOk = false;
    }
    const status = dbOk ? 200 : 503;
    return res.status(status).json({
      ok:      dbOk,
      service: 'login-server',
      uptime:  Math.floor(process.uptime()),
      ts:      new Date().toISOString(),
    });
  }));

  // 1. Session Init: /api/session/init
  app.post('/api/session/init', rateLimit, asyncHandler(async (req, res) => {
    const { fingerprint, action } = req.body || {};
    const sessionId = crypto.randomBytes(16).toString('hex');
    // 32-byte (256-bit) AES key in base64
    const key = crypto.randomBytes(32).toString('base64');

    await sessions.create({ sessionId, sessionKey: key, fingerprint: fingerprint || 'unknown', action: action || 'generic' });

    req.log && req.log.info({ sessionId: sessionId.slice(0, 10), action }, 'secure session initialized');
    return res.status(200).json({
      session_id: sessionId,
      key,
      ttl: sessions.SESSION_TTL_MS ? sessions.SESSION_TTL_MS / 1000 : 1800,
    });
  }));

  // 2. Cookie Accept: /api/cookies/accept
  app.post('/api/cookies/accept', (req, res) => {
    res.cookie('cookie_consent', 'accepted', {
      maxAge: 365 * 24 * 60 * 60 * 1000,
      httpOnly: false,
      sameSite: 'lax',
      secure: config.isProduction,
    });
    return res.status(200).json({ success: true, message: 'Cookies accepted' });
  });

  // 3. User Registration: /api/register & /api/auth/register
  const handleRegister = asyncHandler(async (req, res) => {
    const sessionId = req.get('X-Session-ID') || (req.body && req.body.session_id);
    const session = sessionId ? await sessions.get(sessionId) : null;
    const sessionKey = session ? session.key : null;

    const payload = req.body && req.body.payload
      ? decryptPayload(req.body.payload, sessionKey)
      : req.body || {};

    const username = (payload.username || '').trim();
    const password = payload.password || '';
    const email = (payload.email || payload.username || '').trim().toLowerCase();
    const key = (payload.key || '').trim();
    const otp = (payload.otp || '').trim();

    if (!username || username.length < 3) {
      const errResp = { success: false, message: 'Invalid username (minimum 3 characters).' };
      return res.status(400).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
    }

    if (!password || password.length < 4) {
      const errResp = { success: false, message: 'Invalid password (minimum 4 characters).' };
      return res.status(400).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
    }

    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      const errResp = { success: false, message: 'Invalid email address.' };
      return res.status(400).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
    }

    // An access key is required to register.
    if (!key) {
      const errResp = { success: false, message: 'An access key is required.' };
      return res.status(400).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
    }

    // Verify OTP if OTP verification was triggered for this email
    if (otp || await otpCodes.has(email, 'otp')) {
      const entry = await otpCodes.get(email, 'otp');
      if (!entry) {
        const errResp = { success: false, message: 'Verification code has expired. Please request a new code.' };
        return res.status(400).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
      }
      if (entry.code !== otp) {
        const attempts = await otpCodes.incrementAttempts(email, 'otp');
        if (attempts >= otpCodes.MAX_ATTEMPTS) {
          await otpCodes.consume(email, 'otp');
          const errResp = { success: false, message: 'Too many incorrect attempts. Please request a new code.' };
          return res.status(400).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
        }
        const errResp = { success: false, message: 'Invalid verification code.' };
        return res.status(400).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
      }
      // OTP valid -> consume it so it cannot be reused
      await otpCodes.consume(email, 'otp');
    }

    // Check if username is already taken.
    if (typeof guests.findByUsername === 'function') {
      const existingByUsername = await guests.findByUsername(username);
      if (existingByUsername) {
        const existsResp = {
          success: false,
          code: 'USERNAME_TAKEN',
          message: 'Username is already taken, please choose another username.',
        };
        return res.status(400).json(sessionKey ? encryptResponse(existsResp, sessionKey) : existsResp);
      }
    }

    // Check if account already exists (by email).
    const existingByEmail = await guests.findByEmail(email);
    if (existingByEmail) {
      const existsResp = {
        account_exists: true,
        success: false,
        code: 'EMAIL_EXISTS',
        username,
        message: 'This email is already registered, please sign in.',
      };
      return res.status(400).json(sessionKey ? encryptResponse(existsResp, sessionKey) : existsResp);
    }

    const now = nowSeconds();
    const nowIso = new Date(now * 1000).toISOString();
    const passwordHash = hashPassword(password);

    // Allocate a stable open_id up front (deterministic from email) and consume
    // the single-use key. If the key is missing/already used we abort before
    // touching accounts. Because withUidRetry re-throws any non-duplicate error,
    // we validate the key result inside the retry and bail with a flag.
    let invalidKey = false;
    let created = null;
    try {
      created = await withUidRetry(async () => {
        const uid = await nextUid(guests);
        const openId = 'user-' + crypto.createHash('sha256').update(email).digest('hex').slice(0, 16);

        const guestDoc = {
          open_id: openId,
          uid,
          dc_id: 'reg-' + uid,
          dc_handle: username,
          dc_email: email,
          password_hash: passwordHash,
          renovation: false,
          access_token: null,
          refresh_token: null,
          access_expiry: null,
          refresh_expiry: null,
          create_time: null,
          last_login: null,
          last_ip: req.ip,
          registered_at: nowIso,
          registered_ip: req.ip,
          renovated_at: null,
          renovated_ip: null,
          platform: 3,
        };

        const accountDoc = {
          open_id: openId,
          uid,
          nickname: username,
          banned: false,
          ban_reason: null,
          authorized: true,
          under_analysis: false,
          created_at: nowIso,
        };

        // Consume the single-use key. If it is missing or already used, abort.
        const consumed = await keys.consume(key, openId);
        if (!consumed) {
          invalidKey = true;
          return null;
        }

        await guests.insertUser(guestDoc);
        await accounts.insertAccount(accountDoc);
        return { uid, openId };
      });
    } catch (err) {
      // Log the full error so we can diagnose the "Registration error".
      req.log && req.log.error({ err, username, email }, 'registration failed');
      const errResp = {
        success: false,
        message: (err && err.message) || 'Registration failed. Please try again.',
      };
      return res.status(500).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
    }

    if (invalidKey) {
      const errResp = { success: false, invalid_key: true, message: 'Invalid or already-used access key.' };
      return res.status(400).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
    }

    if (!created) {
      const errResp = { success: false, message: 'Registration failed. Please try again.' };
      return res.status(500).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
    }

    // Issue tokens for the new user
    const tokenSet = await issueTokens(guests, created.openId, { ip: req.ip, now });

    req.log && req.log.info({ uid: created.uid, username, openId: created.openId }, 'frontend user registered');
    // Audit: registration event
    auditLog.register(req, { openId: created.openId, uid: created.uid, username });

    // Discord Webhook Alerts (non-blocking)
    webhookNotifier.notifyUserRegistered({
      openId: created.openId,
      uid: created.uid,
      email,
      dcHandle: username,
      ip: req.ip,
    });
    webhookNotifier.notifyKeyConsumed({
      key,
      openId: created.openId,
      uid: created.uid,
      ip: req.ip,
    });

    // Send Welcome Email asynchronously via Resend (fire-and-forget, does not block response)
    if (email && emailService && typeof emailService.sendWelcomeEmail === 'function') {
      emailService.sendWelcomeEmail({ to: email, username, uid: created.uid }).catch((mailErr) => {
        req.log && req.log.warn({ err: mailErr.message, email, uid: created.uid }, 'welcome email delivery failed');
      });
    }

    const successResp = {
      success: true,
      uid: created.uid,
      open_id: created.openId,
      access_token: tokenSet.access_token,
      message: 'Account created successfully!',
    };

    if (sessionKey) {
      return res.status(200).json(encryptResponse(successResp, sessionKey));
    }
    return res.status(200).json(successResp);
  });

  app.post('/api/register', rateLimit, handleRegister);
  app.post('/api/auth/register', rateLimit, handleRegister);

  // 4. Renew Key: /api/account/renew
  app.post('/api/account/renew', rateLimit, asyncHandler(async (req, res) => {
    const sessionId = req.get('X-Session-ID');
    const session = sessionId ? await sessions.get(sessionId) : null;
    const sessionKey = session ? session.key : null;

    const payload = req.body && req.body.payload
      ? decryptPayload(req.body.payload, sessionKey)
      : req.body || {};

    const resp = { success: true, message: 'Key renewed successfully!' };
    return res.status(200).json(sessionKey ? encryptResponse(resp, sessionKey) : resp);
  }));

  // 5. Reset Password: /api/account/reset_password
  app.post('/api/account/reset_password', rateLimit, asyncHandler(async (req, res) => {
    const sessionId = req.get('X-Session-ID');
    const session = sessionId ? await sessions.get(sessionId) : null;
    const sessionKey = session ? session.key : null;

    const payload = req.body && req.body.payload
      ? decryptPayload(req.body.payload, sessionKey)
      : req.body || {};

    const resp = { success: true, message: 'Password changed successfully!' };
    return res.status(200).json(sessionKey ? encryptResponse(resp, sessionKey) : resp);
  }));

  // 6. Generic Secure Process: /api/secure/process
  app.post('/api/secure/process', rateLimit, asyncHandler(async (req, res) => {
    const sessionId = req.get('X-Session-ID');
    const session = sessionId ? await sessions.get(sessionId) : null;
    const sessionKey = session ? session.key : null;

    const payload = req.body && req.body.data
      ? decryptPayload(req.body.data, sessionKey)
      : req.body || {};

    const action = payload.action || 'unknown';
    const result = { success: true, action, processed_at: Date.now() };

    return res.status(200).json(sessionKey ? encryptResponse(result, sessionKey) : result);
  }));

  // 7. Panel Login: /panel/login & /api/login & /api/auth/login
  // Authenticates with the email + password registered on /register, issues
  // tokens, and (for form posts from the game's WebView with a pair_id)
  // completes the pairing and redirects to fbconnect://success#... so the
  // game intercepts the login.  For direct browser access (no pair_id) a
  // branded success page is shown instead.
  const loginRateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 10,
    blockMs: 2 * 60_000,
  });

  const handlePanelLogin = asyncHandler(async (req, res) => {
    const { username, password, pair_id } = req.body || {};
    const loginId = String(username || '').trim().toLowerCase();
    if (!loginId || !password) {
      return res.status(400).send('Email and password are required.');
    }

    // Look up by email first, then fall back to the game handle (dc_handle).
    let guest = await guests.findByEmail(loginId);
    if (!guest) guest = await guests.findByDcId(loginId);

    // Check account lockout status
    if (guest && guest.locked_until && new Date(guest.locked_until) > new Date()) {
      webhookNotifier.notifySecurityAlert({
        event: 'Locked Account Login Attempt',
        details: { openId: guest.open_id, uid: guest.uid, lockedUntil: guest.locked_until },
        ip: req.ip,
        level: 'WARNING',
      });
      if (req.accepts('html') && !req.xhr && !req.path.startsWith('/api/')) {
        return res.redirect(`/login?error=locked`);
      }
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_LOCKED',
        message: 'Account is temporarily locked due to multiple failed login attempts. Please try again later.',
      });
    }

    if (!guest || !guest.password_hash || !verifyPassword(password, guest.password_hash)) {
      if (guest && typeof guests.recordFailedLogin === 'function') {
        const lockoutRes = await guests.recordFailedLogin(
          guest.open_id,
          config.MAX_FAILED_LOGIN_ATTEMPTS,
          config.ACCOUNT_LOCKOUT_MINUTES
        );
        if (lockoutRes.isLocked) {
          webhookNotifier.notifySecurityAlert({
            event: 'Account Lockout Triggered',
            details: { openId: guest.open_id, uid: guest.uid, attempts: lockoutRes.failed_attempts },
            ip: req.ip,
            level: 'DANGER',
          });
        }
      }
      if (req.accepts('html') && !req.xhr && !req.path.startsWith('/api/')) {
        return res.redirect(`/login?error=invalid`);
      }
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Reset failed login counter on successful verification
    if (guest.failed_attempts > 0 && typeof guests.resetFailedLogins === 'function') {
      await guests.resetFailedLogins(guest.open_id);
    }

    if (guest.platform !== 3 && guests.updatePlatform) {
      await guests.updatePlatform(guest.open_id, 3);
    }

    const now = nowSeconds();
    const tokenSet = await issueTokens(guests, guest.open_id, { ip: req.ip, now });

    req.log && req.log.info({ uid: guest.uid, open_id: guest.open_id, pair_id: pair_id || null }, 'frontend user logged in');
    // Audit: login event
    auditLog.login(req, { openId: guest.open_id, uid: guest.uid, method: 'password' });

    // ── Build the fbconnect:// redirect that the game's WebView intercepts ──
    const redirectUri = 'fbconnect://success';
    const signedRequest = buildSignedRequest({
      uid: guest.uid,
      accessToken: tokenSet.access_token,
      appId: config.APP_ID,
      appSecret: config.APP_SECRET,
      issuedAt: tokenSet.create_time,
    });
    const dataAccessExpiry = tokenSet.create_time + DATA_ACCESS_OFFSET_SECONDS;
    const redirectUrl =
      `${redirectUri}#granted_scopes=${GRANTED_SCOPES}` +
      `&denied_scopes=` +
      `&signed_request=${signedRequest}` +
      `&access_token=${tokenSet.access_token}` +
      `&data_access_expiration_time=${dataAccessExpiry}` +
      `&expires_in=1296000`;

    // If a pair_id was sent, mark the pairing completed so the polling loop
    // also picks it up (belt-and-suspenders for the Discord-flow path).
    if (pair_id && pairings && pairings.markCompleted) {
      await pairings.markCompleted(pair_id, { redirectUrl });
    }

    // Serve a page with <meta refresh> pointing at fbconnect://success#...
    // The game's native URL-scheme handler intercepts this and enters the game.
    // In a regular browser the custom-scheme redirect is inert; the page is
    // still usable as a "you may close this tab" fallback.
    return res.status(200).type('html').send(renderCompletePage(redirectUrl));
  });

  app.post('/panel/login', loginRateLimit, handlePanelLogin);
  app.post('/api/login', loginRateLimit, handlePanelLogin);
  app.post('/api/auth/login', loginRateLimit, handlePanelLogin);

  // 8. Key Verification & Status API
  const { issueKey } = require('../key-flow');
  const {
    extractVerifySessionId,
    getVerificationTransaction,
    completeRequirementsChallenge,
    recordKeyIssued,
    runWithClaimLock,
    TransactionState,
  } = require('../verification-store');

  const keysRateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 20,
    blockMs: 60_000,
  });

  // Check current session & transaction status
  app.get('/api/keys/session', asyncHandler(async (req, res) => {
    const txId = extractVerifySessionId(req) || (req.query && req.query.token);
    const tx = getVerificationTransaction(txId);

    if (!tx) {
      return res.status(200).json({
        authenticated: false,
        status: 'unauthenticated',
        state: 'UNAUTHENTICATED',
        key: null,
      });
    }

    const minSeconds = config.KEYS_MIN_VERIFY_SECONDS || 15;
    const elapsed = Math.round((Date.now() - (tx.blogOpenedAt || tx.createdAt)) / 1000);

    // If in BLOG_PENDING, check if the required time has elapsed to auto-verify
    if (tx.status === TransactionState.BLOG_PENDING && elapsed >= minSeconds) {
      completeRequirementsChallenge(tx.id, null, { minSeconds });
    }

    return res.status(200).json({
      authenticated: Boolean(tx.dcId),
      status: tx.status,
      state: tx.status,
      user: tx.dcId ? {
        id: tx.dcId,
        username: tx.dcUsername,
        handle: tx.dcHandle,
        avatar: tx.dcAvatar,
      } : null,
      elapsed,
      minSeconds,
      remaining: Math.max(0, minSeconds - elapsed),
      blogUrl: config.KEYS_ALPHAREDE_LINK || config.KEYS_BLOG_URL || '',
      isVerified: tx.status === TransactionState.VERIFIED || tx.status === TransactionState.KEY_ISSUED,
      key: tx.issuedKey || null,
    });
  }));

  // Complete requirement challenge (Only server verifiable completion / token)
  app.post('/api/keys/complete-challenge', keysRateLimit, asyncHandler(async (req, res) => {
    const txId = extractVerifySessionId(req) || (req.body && req.body.txId);
    const token = (req.body && req.body.token) || req.query.token || req.query.vtok;
    if (!txId) {
      return res.status(400).json({ success: false, reason: 'INVALID_REQUEST', message: 'No active verification session.' });
    }

    const result = completeRequirementsChallenge(txId, token, {
      minSeconds: config.KEYS_MIN_VERIFY_SECONDS || 12,
    });

    if (!result.ok) {
      return res.status(400).json({ success: false, reason: result.reason, message: result.message, remaining: result.remaining });
    }

    return res.status(200).json({ success: true, state: result.tx.status, isVerified: true });
  }));

  // Complete blog endpoint (alias for webhooks / redirect landing)
  app.post('/api/keys/complete', keysRateLimit, asyncHandler(async (req, res) => {
    const txId = extractVerifySessionId(req) || (req.body && req.body.txId);
    const token = (req.body && req.body.token) || req.query.token || req.query.vtok;
    if (!txId) {
      return res.status(400).json({ success: false, reason: 'INVALID_REQUEST', message: 'No active verification session.' });
    }

    const result = completeRequirementsChallenge(txId, token, {
      minSeconds: config.KEYS_MIN_VERIFY_SECONDS || 12,
    });

    if (!result.ok) {
      return res.status(400).json({ success: false, reason: result.reason, message: result.message, remaining: result.remaining });
    }

    return res.status(200).json({ success: true, state: result.tx.status, isVerified: true });
  }));

  // Atomic key verification & claim handler
  const handleKeyClaim = asyncHandler(async (req, res) => {
    const txId = extractVerifySessionId(req) || (req.body && req.body.token) || req.query.token;
    const tx = getVerificationTransaction(txId);

    // Condition 1 & 4: Active transaction exists
    if (!tx) {
      return res.status(401).json({
        success: false,
        reason: 'VERIFICATION_REQUIRED',
        message: 'No active verification session found. Please reconnect Discord.',
      });
    }

    // Condition 2 & 3: Discord verified
    if (!tx.dcId || tx.status === TransactionState.STARTED || tx.status === TransactionState.DISCORD_PENDING) {
      return res.status(403).json({
        success: false,
        reason: 'DISCORD_INCOMPLETE',
        message: 'Discord verification is not completed.',
      });
    }

    // Condition 5: Transaction not expired
    if (Date.now() > tx.expiresAt || tx.status === TransactionState.EXPIRED) {
      return res.status(403).json({
        success: false,
        reason: 'VERIFICATION_EXPIRED',
        message: 'Verification session has expired. Please start again.',
      });
    }

    // Condition 6 & 7: Blog & unlock requirements must be completed
    if (tx.status === TransactionState.BLOG_PENDING) {
      const minSeconds = config.KEYS_MIN_VERIFY_SECONDS || 15;
      const elapsed = Math.round((Date.now() - (tx.blogOpenedAt || tx.createdAt)) / 1000);
      if (elapsed >= minSeconds) {
        completeRequirementsChallenge(tx.id, null, { minSeconds });
      } else {
        const remaining = Math.max(1, minSeconds - elapsed);
        return res.status(403).json({
          success: false,
          reason: 'BLOG_INCOMPLETE',
          message: `Please complete the required verification steps first (${remaining}s remaining).`,
        });
      }
    }

    // If key already issued for this transaction, return it idempotently (Condition 8 & 10)
    if (tx.issuedKey || tx.status === TransactionState.KEY_ISSUED) {
      return res.status(200).json({
        success: true,
        key: tx.issuedKey,
        alreadyClaimed: true,
        user: { username: tx.dcUsername, avatar: tx.dcAvatar },
      });
    }

    // Only allow issuance if state is strictly VERIFIED
    if (tx.status !== TransactionState.VERIFIED) {
      return res.status(403).json({
        success: false,
        reason: 'INVALID_STATE',
        message: 'Verification steps are not complete.',
      });
    }

    // Condition 8, 9, 10: Execute atomic claim protected by mutex lock
    try {
      const key = await runWithClaimLock(txId, async () => {
        // Double-check inside lock
        if (tx.issuedKey) return tx.issuedKey;

        // Mint the access key
        const newKey = await issueKey(keys, { dcId: tx.dcId, log: req.log });
        recordKeyIssued(txId, newKey);
        return newKey;
      });

      req.log && req.log.info({ dc_id: tx.dcId, tx_id: txId.slice(0, 8) }, 'access key verified and issued atomically');

      return res.status(200).json({
        success: true,
        key,
        user: { username: tx.dcUsername, avatar: tx.dcAvatar },
      });
    } catch (err) {
      if (err.message === 'CONCURRENT_CLAIM_IN_PROGRESS') {
        return res.status(429).json({
          success: false,
          reason: 'CONCURRENT_CLAIM',
          message: 'A claim request is already processing. Please wait.',
        });
      }
      req.log && req.log.error({ err }, 'failed to issue key');
      return res.status(500).json({ success: false, reason: 'INTERNAL_ERROR', message: 'Server error. Please try again.' });
    }
  });

  app.post('/api/keys/verify', keysRateLimit, handleKeyClaim);
  app.post('/api/keys/claim', keysRateLimit, handleKeyClaim);
  app.post('/api/keys/redeem', keysRateLimit, handleKeyClaim);
  app.get('/api/keys/verify', keysRateLimit, handleKeyClaim);

  // -------------------------------------------------------------------------
  // Resend Email API Endpoints (OTP Verification & Password Reset)
  // -------------------------------------------------------------------------

  // POST /api/auth/send-otp (Send 6-digit email verification code)
  app.post('/api/auth/send-otp', rateLimit, asyncHandler(async (req, res) => {
    const email = (req.body && req.body.email ? String(req.body.email) : '').trim().toLowerCase();
    const username = (req.body && req.body.username ? String(req.body.username) : '').trim();
    const key = (req.body && req.body.key ? String(req.body.key) : '').trim();

    if (!username || username.length < 3) {
      return res.status(400).json({ success: false, message: 'Username must be at least 3 characters.' });
    }

    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    // 1. Check if Username already exists in the database
    if (typeof guests.findByUsername === 'function') {
      const existingUser = await guests.findByUsername(username);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          code: 'USERNAME_TAKEN',
          message: 'Username is already taken, please choose another username.',
        });
      }
    }

    // 2. Check if Email already exists in the database
    const existingEmail = await guests.findByEmail(email);
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        code: 'EMAIL_EXISTS',
        message: 'This email is already registered, please sign in or reset your password.',
      });
    }

    // 3. Check Access Key validity if provided
    if (key && keys && typeof keys.findByKey === 'function') {
      const keyDoc = await keys.findByKey(key);
      if (!keyDoc) {
        return res.status(400).json({ success: false, code: 'INVALID_KEY', message: 'Invalid access key.' });
      }
      if (keyDoc.status !== 'unused') {
        return res.status(400).json({
          success: false,
          code: 'KEY_ALREADY_USED',
          message: 'This access key has already been used. Please get a new key from Discord.',
        });
      }
    }

    const code = generateOtpCode();
    await otpCodes.set(email, 'otp', code);

    try {
      await emailService.sendOtpEmail({ to: email, code, username });
      req.log && req.log.info({ email }, 'verification OTP email sent');
      return res.status(200).json({ success: true, message: 'Verification code sent to your email.' });
    } catch (err) {
      req.log && req.log.error({ err: err.message, email }, 'failed to send OTP email via Resend');
      let userMsg = 'Failed to send email. Please verify your email address and try again.';
      if (err.message && err.message.includes('only send testing emails to your own email address')) {
        userMsg = 'In Resend test mode, you can only send emails to your verified account email. To enable sending to all emails, verify your domain at resend.com/domains';
      }
      return res.status(400).json({ success: false, message: userMsg });
    }
  }));

  // POST /api/auth/verify-otp (Verify 6-digit email code)
  app.post('/api/auth/verify-otp', rateLimit, asyncHandler(async (req, res) => {
    const email = (req.body && req.body.email ? String(req.body.email) : '').trim().toLowerCase();
    const code = (req.body && req.body.code ? String(req.body.code) : '').trim();

    if (!email || !code) {
      return res.status(400).json({ success: false, message: 'Email and verification code are required.' });
    }

    const entry = await otpCodes.get(email, 'otp');
    if (!entry) {
      return res.status(400).json({ success: false, message: 'Verification code has expired. Please request a new one.' });
    }

    if (entry.code !== code) {
      const attempts = await otpCodes.incrementAttempts(email, 'otp');
      if (attempts >= otpCodes.MAX_ATTEMPTS) {
        await otpCodes.consume(email, 'otp');
        return res.status(400).json({ success: false, message: 'Too many incorrect attempts. Please request a new code.' });
      }
      return res.status(400).json({ success: false, message: 'Invalid verification code.' });
    }

    // Code verified successfully — consume so it cannot be reused
    await otpCodes.consume(email, 'otp');
    return res.status(200).json({ success: true, verified: true, message: 'Email verified successfully.' });
  }));

  // POST /api/auth/forgot-password (Send password reset email)
  app.post('/api/auth/forgot-password', rateLimit, asyncHandler(async (req, res) => {
    const email = (req.body && req.body.email ? String(req.body.email) : '').trim().toLowerCase();

    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    const user = await guests.findByEmail(email);
    if (!user) {
      return res.status(200).json({ success: true, message: 'If an account exists with this email, a reset code was sent.' });
    }

    const code = generateOtpCode();
    await otpCodes.set(email, 'reset', code);

    try {
      await emailService.sendPasswordResetEmail({
        to: email,
        username: user.dc_handle || user.nickname || 'Player',
        code,
      });
      req.log && req.log.info({ email, uid: user.uid }, 'password reset email sent');
      return res.status(200).json({ success: true, message: 'If an account exists with this email, a reset code was sent.' });
    } catch (err) {
      req.log && req.log.error({ err, email }, 'failed to send password reset email');
      return res.status(500).json({ success: false, message: 'Failed to send reset email.' });
    }
  }));

  // POST /api/auth/reset-password (Reset password with code)
  app.post('/api/auth/reset-password', rateLimit, asyncHandler(async (req, res) => {
    const email = (req.body && req.body.email ? String(req.body.email) : '').trim().toLowerCase();
    const code = (req.body && req.body.code ? String(req.body.code) : '').trim();
    const newPassword = (req.body && req.body.newPassword ? String(req.body.newPassword) : '');

    if (!email || !code || !newPassword || newPassword.length < 4) {
      return res.status(400).json({ success: false, message: 'All fields are required (password minimum 4 characters).' });
    }

    const entry = await otpCodes.get(email, 'reset');
    if (!entry) {
      return res.status(400).json({ success: false, message: 'Reset code has expired. Please request a new one.' });
    }

    if (entry.code !== code) {
      const attempts = await otpCodes.incrementAttempts(email, 'reset');
      if (attempts >= otpCodes.MAX_ATTEMPTS) {
        await otpCodes.consume(email, 'reset');
        return res.status(400).json({ success: false, message: 'Too many incorrect attempts. Please request a new reset code.' });
      }
      return res.status(400).json({ success: false, message: 'Invalid reset code.' });
    }

    const user = await guests.findByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    const newHash = hashPassword(newPassword);
    await guests.updatePassword(user.open_id, newHash);
    await otpCodes.consume(email, 'reset');

    // Audit: password reset event
    auditLog.passwordReset(req, { openId: user.open_id, uid: user.uid });

    req.log && req.log.info({ email, uid: user.uid }, 'password reset successfully');
    return res.status(200).json({ success: true, message: 'Password has been reset successfully. You can now login.' });
  }));

  // ── Refresh Token Rotation: /api/auth/refresh ─────────────────────────────
  // Clients present their refresh_token to receive a fresh access + refresh
  // pair. The old refresh token is immediately invalidated (rotation), so
  // replaying a stolen token after rotation fails with 401.
  const refreshRateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 10,
    blockMs: 5 * 60_000,
  });

  app.post('/api/auth/refresh', refreshRateLimit, asyncHandler(async (req, res) => {
    const token = (req.body && req.body.refresh_token) ||
                  (req.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim() ||
                  null;

    if (!token) {
      return res.status(400).json({ error: 'missing_token', message: 'refresh_token is required.' });
    }

    const result = await validateRefreshToken(guests, token);
    if (!result.ok) {
      return res.status(401).json({ error: result.reason, message: 'Refresh token is invalid or expired.' });
    }

    const user = result.user;
    const now  = nowSeconds();
    const tokenSet = await refreshAccessToken(guests, user.open_id, { now });

    // Audit: token refresh
    auditLog.tokenRefresh(req, { openId: user.open_id, uid: user.uid });

    req.log && req.log.info({ uid: user.uid, open_id: user.open_id }, 'tokens rotated via refresh');

    return res.status(200).json({
      access_token:   tokenSet.access_token,
      refresh_token:  tokenSet.refresh_token,
      access_expiry:  tokenSet.access_expiry,
      refresh_expiry: tokenSet.refresh_expiry,
    });
  }));

  // ── Redeem Code: /api/redeem ──────────────────────────────────────────────
  const redeemRateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 10,
    blockMs: 2 * 60_000,
  });

  app.post('/api/redeem', redeemRateLimit, asyncHandler(async (req, res) => {
    const { code, open_id, access_token } = req.body || {};
    const bearer = (req.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const token = access_token || bearer;

    if (!code || typeof code !== 'string') {
      return res.status(400).json({ success: false, message: 'Redeem code is required.' });
    }

    if (!token && !open_id) {
      return res.status(401).json({ success: false, message: 'Authentication required to redeem code.' });
    }

    let user = null;
    if (token) {
      user = await guests.findByAccessToken(token);
    } else if (open_id) {
      user = await guests.findByOpenId(open_id);
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid player session or token.' });
    }

    if (!redeem || typeof redeem.redeemCode !== 'function') {
      return res.status(503).json({ success: false, message: 'Redeem code system is currently unavailable.' });
    }

    const result = await redeem.redeemCode({
      code,
      openId: user.open_id,
      uid: user.uid,
      ip: req.ip,
    });

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.reason, message: result.message });
    }

    // Audit and Discord Webhook alert
    req.log && req.log.info({ code, uid: user.uid, rewardType: result.rewardType, rewardAmount: result.rewardAmount }, 'code redeemed');
    webhookNotifier.notifyRedeemCodeUsed({
      code,
      openId: user.open_id,
      uid: user.uid,
      rewardType: result.rewardType,
      rewardAmount: result.rewardAmount,
      ip: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: `Code redeemed successfully! Received ${result.rewardAmount}x ${result.rewardType}`,
      reward: {
        type: result.rewardType,
        amount: result.rewardAmount,
        meta: result.rewardMeta,
      },
    });
  }));

  // ── Redeem History: /api/redeem/history ───────────────────────────────────
  app.get('/api/redeem/history', asyncHandler(async (req, res) => {
    const bearer = (req.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const token = req.query.access_token || bearer;
    const openId = req.query.open_id;

    if (!token && !openId) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    let user = null;
    if (token) {
      user = await guests.findByAccessToken(token);
    } else if (openId) {
      user = await guests.findByOpenId(openId);
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid session.' });
    }

    const history = await redeem.getUserRedemptions(user.open_id);
    return res.status(200).json({ success: true, history });
  }));

  // Aliases for /api/rewards/*
  app.post('/api/rewards/redeem', redeemRateLimit, asyncHandler(async (req, res, next) => {
    return app._router.handle({ ...req, url: '/api/redeem' }, res, next);
  }));
  app.get('/api/rewards/history', asyncHandler(async (req, res, next) => {
    return app._router.handle({ ...req, url: '/api/redeem/history' }, res, next);
  }));
};

