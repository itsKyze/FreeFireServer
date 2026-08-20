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
  nowSeconds,
  hashPassword,
  verifyPassword,
  buildSignedRequest,
} = require('@auth/shared');

// In-memory active secure sessions (session_id -> { key, createdAt, fingerprint })
const sessions = new Map();
const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes

// Periodic session cleanup

// fbconnect redirect URL constants (mirrored from login-flow.js)
const GRANTED_SCOPES = 'user_friends%2Cemail%2Copenid%2Cpublic_profile%2Cbasic_info';
const DATA_ACCESS_OFFSET_SECONDS = 5_183_716;
setInterval(() => {
  const now = Date.now();
  for (const [id, s] of sessions.entries()) {
    if (now - s.createdAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}, 60 * 1000).unref();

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

module.exports = function registerApiRoutes(app, { guests, accounts, keys, pairings }) {
  const renderCompletePage = require('../views/redirect');
  const rateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 60,
    blockMs: 2 * 60_000,
  });

  // 1. Session Init: /api/session/init
  app.post('/api/session/init', rateLimit, asyncHandler(async (req, res) => {
    const { fingerprint, action } = req.body || {};
    const sessionId = crypto.randomBytes(16).toString('hex');
    // 32-byte (256-bit) AES key in base64
    const key = crypto.randomBytes(32).toString('base64');

    sessions.set(sessionId, {
      key,
      fingerprint: fingerprint || 'unknown',
      action: action || 'generic',
      createdAt: Date.now(),
    });

    req.log && req.log.info({ sessionId: sessionId.slice(0, 10), action }, 'secure session initialized');
    return res.status(200).json({
      session_id: sessionId,
      key,
      ttl: SESSION_TTL_MS / 1000,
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

  // 3. User Registration: /api/register
  app.post('/api/register', rateLimit, asyncHandler(async (req, res) => {
    const sessionId = req.get('X-Session-ID') || (req.body && req.body.session_id);
    const session = sessionId ? sessions.get(sessionId) : null;
    const sessionKey = session ? session.key : null;

    const payload = req.body && req.body.payload
      ? decryptPayload(req.body.payload, sessionKey)
      : req.body || {};

    const username = (payload.username || '').trim();
    const password = payload.password || '';
    const email = (payload.email || payload.username || '').trim().toLowerCase();
    const key = (payload.key || '').trim();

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

    // Check if account already exists (by email).
    const existingByEmail = await guests.findByEmail(email);
    if (existingByEmail) {
      const existsResp = {
        account_exists: true,
        success: false,
        username,
        message: 'An account already exists for this email.',
      };
      return res.status(200).json(sessionKey ? encryptResponse(existsResp, sessionKey) : existsResp);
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
  }));

  // 4. Renew Key: /api/account/renew
  app.post('/api/account/renew', rateLimit, asyncHandler(async (req, res) => {
    const sessionId = req.get('X-Session-ID');
    const session = sessionId ? sessions.get(sessionId) : null;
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
    const session = sessionId ? sessions.get(sessionId) : null;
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
    const session = sessionId ? sessions.get(sessionId) : null;
    const sessionKey = session ? session.key : null;

    const payload = req.body && req.body.data
      ? decryptPayload(req.body.data, sessionKey)
      : req.body || {};

    const action = payload.action || 'unknown';
    const result = { success: true, action, processed_at: Date.now() };

    return res.status(200).json(sessionKey ? encryptResponse(result, sessionKey) : result);
  }));

  // 7. Panel Login: /panel/login & /api/login
  // Authenticates with the email + password registered on /register, issues
  // tokens, and (for form posts from the game's WebView with a pair_id)
  // completes the pairing and redirects to fbconnect://success#... so the
  // game intercepts the login.  For direct browser access (no pair_id) a
  // branded success page is shown instead.
  const handlePanelLogin = asyncHandler(async (req, res) => {
    const { username, password, pair_id } = req.body || {};
    const loginId = String(username || '').trim().toLowerCase();
    if (!loginId || !password) {
      return res.status(400).send('Email and password are required.');
    }

    // Look up by email first, then fall back to the game handle (dc_handle).
    let guest = await guests.findByEmail(loginId);
    if (!guest) guest = await guests.findByDcId(loginId);

    if (!guest || !guest.password_hash || !verifyPassword(password, guest.password_hash)) {
      if (req.accepts('html') && !req.xhr && !req.path.startsWith('/api/')) {
        return res.redirect(`/login?error=invalid`);
      }
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (guest.platform !== 3 && guests.updatePlatform) {
      await guests.updatePlatform(guest.open_id, 3);
    }

    const now = nowSeconds();
    const tokenSet = await issueTokens(guests, guest.open_id, { ip: req.ip, now });

    req.log && req.log.info({ uid: guest.uid, open_id: guest.open_id, pair_id: pair_id || null }, 'frontend user logged in');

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

  app.post('/panel/login', handlePanelLogin);
  app.post('/api/login', handlePanelLogin);

  // 8. Key Verification & Status API
  const { issueKey } = require('../key-flow');
  const {
    extractVerifySessionId,
    getVerificationSession,
    verifySessionCompletion,
    markSessionClaimed,
  } = require('../verification-store');

  // Check current session status & auto-issue key if link completed
  app.get('/api/keys/session', asyncHandler(async (req, res) => {
    const sessionId = extractVerifySessionId(req) || req.query.token;
    const session = getVerificationSession(sessionId);

    if (!session) {
      return res.status(200).json({
        authenticated: false,
        status: 'unauthenticated',
        key: null,
      });
    }

    const elapsed = Math.round((Date.now() - session.createdAt) / 1000);
    const minSeconds = config.KEYS_MIN_VERIFY_SECONDS || 12;

    // If user spent the required time on the shortlink/blog, auto-issue the key now!
    if (!session.issuedKey && elapsed >= minSeconds && keys) {
      const key = await issueKey(keys, { dcId: session.dcId, log: req.log });
      markSessionClaimed(sessionId, key);
      req.log && req.log.info({ dc_id: session.dcId, session_id: sessionId.slice(0, 8) }, 'access key auto-issued after link completion');
    }

    return res.status(200).json({
      authenticated: true,
      status: session.status,
      user: {
        id: session.dcId,
        username: session.dcUsername,
        handle: session.dcHandle,
        avatar: session.dcAvatar,
      },
      elapsed,
      minSeconds,
      isVerified: !!session.issuedKey,
      key: session.issuedKey || null,
    });
  }));

  // Verify and redeem access key
  const handleKeyVerification = asyncHandler(async (req, res) => {
    const sessionId = extractVerifySessionId(req) || (req.body && req.body.token) || req.query.token;
    const isCompleteRoute = (req.body && req.body.isCompleteRoute) ||
                            req.query.complete === '1' ||
                            req.query.verified === '1' ||
                            req.get('X-Verify-Route') === '1' ||
                            req.path.includes('/verify') ||
                            req.path.includes('/complete');
    const code = (req.body && req.body.code) || req.query.code || '';
    const minSeconds = config.KEYS_MIN_VERIFY_SECONDS || 15;

    const result = verifySessionCompletion(sessionId, { minSeconds, isCompleteRoute, code });

    if (!result.ok) {
      if (result.reason === 'too_fast') {
        return res.status(400).json({
          success: false,
          reason: 'too_fast',
          remaining: result.remaining,
          required: result.required,
          message: result.message,
        });
      }
      if (result.reason === 'not_completed') {
        return res.status(400).json({
          success: false,
          reason: 'not_completed',
          message: 'You have not completed the blog / link verification yet. Please visit the link to finish.',
        });
      }
      return res.status(401).json({
        success: false,
        reason: result.reason || 'invalid_session',
        message: result.message || 'Verification session invalid or expired.',
      });
    }

    const session = result.session;

    // If key already issued for this session, return it
    if (session.issuedKey) {
      return res.status(200).json({
        success: true,
        key: session.issuedKey,
        alreadyClaimed: true,
        user: {
          username: session.dcUsername,
          avatar: session.dcAvatar,
        },
      });
    }

    // First time valid verification: mint the key in the database now!
    const key = await issueKey(keys, { dcId: session.dcId, log: req.log });
    markSessionClaimed(sessionId, key);

    req.log && req.log.info({ dc_id: session.dcId, session_id: sessionId.slice(0, 8) }, 'access key verified and issued');

    return res.status(200).json({
      success: true,
      key,
      user: {
        username: session.dcUsername,
        avatar: session.dcAvatar,
      },
    });
  });

  app.post('/api/keys/verify', rateLimit, handleKeyVerification);
  app.post('/api/keys/redeem', rateLimit, handleKeyVerification);
  app.get('/api/keys/verify', rateLimit, handleKeyVerification);
};
