'use strict';

const crypto = require('crypto');
const path = require('path');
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
} = require('@auth/shared');

// In-memory active secure sessions (session_id -> { key, createdAt, fingerprint })
const sessions = new Map();
const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes

// Periodic session cleanup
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

module.exports = function registerApiRoutes(app, { guests, accounts }) {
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
    const key = (payload.key || '').trim();

    if (!username || username.length < 3) {
      const errResp = { success: false, message: 'Invalid username (minimum 3 characters).' };
      return res.status(400).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
    }

    if (!password || password.length < 4) {
      const errResp = { success: false, message: 'Invalid password (minimum 4 characters).' };
      return res.status(400).json(sessionKey ? encryptResponse(errResp, sessionKey) : errResp);
    }

    // Check if account already exists
    const openId = 'user-' + crypto.createHash('sha256').update(username.toLowerCase()).digest('hex').slice(0, 16);
    const existingGuest = await guests.findByOpenId(openId);
    const existingAccount = await accounts.findByOpenId(openId);

    if (existingGuest || existingAccount) {
      const existsResp = {
        account_exists: true,
        success: false,
        username,
        message: 'Account already exists for this user.',
      };
      return res.status(200).json(sessionKey ? encryptResponse(existsResp, sessionKey) : existsResp);
    }

    const now = nowSeconds();
    const nowIso = new Date(now * 1000).toISOString();

    const created = await withUidRetry(async () => {
      const uid = await nextUid(guests);
      const guestDoc = {
        open_id: openId,
        uid,
        dc_id: 'reg-' + uid,
        dc_handle: username,
        dc_email: `${username}@auth.local`,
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

      await guests.insertUser(guestDoc);
      await accounts.insertAccount(accountDoc);
      return { uid, openId };
    });

    // Issue tokens for the new user
    const tokenSet = await issueTokens(guests, openId, { ip: req.ip, now });

    req.log && req.log.info({ uid: created.uid, username, openId }, 'frontend user registered');

    const successResp = {
      success: true,
      uid: created.uid,
      open_id: openId,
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

    const resp = { success: true, message: 'Key renewed successfully! | تم تجديد المفتاح بنجاح!' };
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

    const resp = { success: true, message: 'Password changed successfully! | تم تغيير كلمة المرور بنجاح!' };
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
  const handlePanelLogin = asyncHandler(async (req, res) => {
    const { username, password } = req.body || {};
    if (!username) {
      return res.status(400).send('Username is required.');
    }
    const openId = 'user-' + crypto.createHash('sha256').update(String(username).toLowerCase()).digest('hex').slice(0, 16);
    let guest = await guests.findByOpenId(openId);
    if (!guest) {
      // Check dc_handle match
      const allGuest = await guests.findByDcId && await guests.findByDcId(username);
      if (allGuest) guest = allGuest;
    }

    if (req.accepts('html') && !req.xhr && !req.path.startsWith('/api/')) {
      return res.send(`
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head><title>Login Success | تسجيل الدخول</title><meta charset="utf-8">
        <style>body{background:#111;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;}</style>
        </head>
        <body>
          <h2 style="color:#4caf50;">✅ Logged in successfully | تم تسجيل الدخول بنجاح</h2>
          <p>Welcome, <strong>${escape(username)}</strong>! | مرحباً <strong>${escape(username)}</strong>!</p>
          <a href="/keys" style="color:#e50914;margin-top:20px;text-decoration:none;border:1px solid #e50914;padding:8px 16px;border-radius:4px;">Go to Panel | الذهاب إلى اللوحة</a>
        </body>
        </html>
      `);
    }

    return res.status(200).json({ success: true, username, message: 'Logged in successfully | تم تسجيل الدخول بنجاح' });
  });

  app.post('/panel/login', handlePanelLogin);
  app.post('/api/login', handlePanelLogin);
};
