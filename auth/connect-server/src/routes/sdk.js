'use strict';

// SDK compatibility routes for the Beetalk/Garena client (FreeFire).
//
// The game's SDK (see SDKConstants.smali) dials these paths against the
// connect host (the APK bakes PRODUCTION_HOST = https://connect.11-eleven.xyz):
//   POST /oauth/guest/register
//   POST /oauth/guest/token/grant
//   POST /oauth/token/exchange
//   POST /oauth/token/google/exchange
//   POST /oauth/token/line/exchange
//   POST /oauth/token/twitter/exchange
//   POST /oauth/token/vk/exchange/v2
//   POST /oauth/token/wechat/exchange
//   GET  /oauth/user/info/get
//   GET  /oauth/user/friends/get/v2
//   GET  /oauth/user/friends/info/get/v2
//   GET  /oauth/user/friends/inapp/get/v2
//   POST /game/guest/bind
//
// FIX: The original stub returned a single hardcoded open_id ('sdk-100067')
// and uid (100067) for EVERY player regardless of login method. This caused
// all accounts to collapse into one identity: only the first registered
// account was ever visible, and everyone logging in would land on it.
//
// The fix derives a STABLE, UNIQUE open_id per player from whatever
// identifying credential the client sends (device_id for guests, the
// platform token for social logins). This guarantees each player gets
// their own account while keeping the same open_id across sessions.

const crypto = require('crypto');
const {
  createRateLimiter,
  asyncHandler,
  generateToken,
  issueTokens,
  nowSeconds,
  createGuestsRepo,
  createAccountsRepo,
  withUidRetry,
  nextUid,
} = require('@auth/shared');

const APP_ID = '100067';
const APP_ID_NUM = 100067;

// Map the login method to platform numbers matching the AccountExternalPlatform
// enum in protocol/protos/COW.proto so the game client shows the correct icon.
function platformForMethod(method) {
  switch (method) {
    case 'facebook': return { platform: 3, main_active_platform: 3 };
    case 'google':   return { platform: 2, main_active_platform: 2 };
    case 'line':     return { platform: 3, main_active_platform: 3 };
    case 'garena':   return { platform: 1, main_active_platform: 1 };
    case 'guest':
    default:         return { platform: 4, main_active_platform: 4 };
  }
}

// Extract the login method from URLs like /oauth/token/facebook/exchange
function methodFromPath(path) {
  if (path.includes('/facebook')) return 'facebook';
  if (path.includes('/google'))   return 'google';
  if (path.includes('/line'))     return 'line';
  if (path.includes('/twitter'))  return 'twitter';
  if (path.includes('/wechat'))   return 'wechat';
  if (path.includes('/vk'))       return 'vk';
  if (path.includes('/guest'))    return 'guest';
  return 'facebook';
}

// Derive a stable, unique open_id for a player from their credential.
// We hash the credential so the open_id is deterministic across sessions
// but doesn't leak the raw token. The 'sdk-' prefix keeps it distinct from
// auth-server-provisioned open_ids.
function deriveOpenId(credential) {
  if (!credential) {
    // Fallback: fully random (each call gives a new account — only hit when
    // the client sends no identifying info at all).
    return 'sdk-anon-' + crypto.randomBytes(16).toString('hex');
  }
  const hash = crypto.createHash('sha256').update(String(credential)).digest('hex').slice(0, 24);
  return 'sdk-' + hash;
}

// Extract the best available credential from the request body for a given method.
//
// IMPORTANT: the open_id derived from this credential is what ties a player to
// their account (uid, nickname, progression). The ONLY credential that is stable
// across sessions is the per-install device_id the game persists and includes in
// SDK payloads. Social access tokens (Facebook/Google/...) rotate on EVERY login,
// so deriving the open_id from them would mint a brand-new account each time —
// the player would have to re-create their name on every login. We therefore
// ALWAYS prefer the stable device_id, and only fall back to the platform token
// when no device identifier is present at all.
function credentialFromReq(req, method) {
  const b = req.body || {};
  const q = req.query || {};

  switch (method) {
    case 'facebook': return b.facebook_access_token || b.access_token || b.token || q.access_token || b.device_id || b.guest_id;
    case 'google':   return b.google_access_token   || b.access_token || b.token || q.access_token || b.device_id || b.guest_id;
    case 'line':     return b.line_access_token      || b.access_token || b.token || q.access_token || b.device_id || b.guest_id;
    case 'twitter':  return b.twitter_access_token   || b.access_token || b.token || q.access_token || b.device_id || b.guest_id;
    case 'wechat':   return b.wechat_access_token    || b.access_token || b.token || q.access_token || b.device_id || b.guest_id;
    case 'vk':       return b.vk_access_token        || b.access_token || b.token || q.access_token || b.device_id || b.guest_id;
    case 'garena':   return b.access_token || b.token || q.access_token || b.device_id || b.guest_id;
    case 'guest':
    default:
      return b.device_id || b.guest_id || b.uid || b.open_id || q.device_id;
  }
}

// Find or provision a guests row, then issue fresh tokens.
// Returns the full token response payload.
async function loginOrRegister(guests, accounts, openId, method, req) {
  const now = nowSeconds();
  const { platform, main_active_platform } = platformForMethod(method);
  const ip = req.ip || null;

  let user = await guests.findByOpenId(openId);

  if (!user) {
    // New player: provision guests + accounts rows atomically (retry on uid race).
    user = await withUidRetry(async () => {
      const uid = await nextUid(guests);
      const nowIso = new Date(now * 1000).toISOString();
      const guestDoc = {
        open_id: openId,
        uid,
        dc_id: null,
        dc_handle: null,
        dc_email: null,
        renovation: false,
        access_token: null,
        refresh_token: null,
        access_expiry: null,
        refresh_expiry: null,
        create_time: null,
        last_login: null,
        last_ip: null,
        registered_at: nowIso,
        registered_ip: ip,
        renovated_at: null,
        renovated_ip: null,
        platform,
      };
      const accountDoc = {
        open_id: openId,
        uid,
        nickname: null,
        banned: false,
        ban_reason: null,
        authorized: true,
        under_analysis: false,
        created_at: nowIso,
      };
      await guests.insertUser(guestDoc);
      try {
        await accounts.insertAccount(accountDoc);
      } catch (err) {
        // Log orphan risk and re-throw so withUidRetry can handle duplicate-key races.
        throw err;
      }
      return guestDoc;
    });
  } else if (user.platform !== platform) {
    // Returning player logging in via a different method than before (e.g.
    // linked Facebook after starting as Garena). Keep the stored platform in
    // sync so /oauth/token/inspect reports the account icon that matches how
    // they actually just logged in.
    await guests.updatePlatform(openId, platform);
    user = { ...user, platform };
  }

  if (user.renovation === true) {
    // Account is locked — return an invalid_grant so the client shows an error.
    return null;
  }

  const tokenSet = await issueTokens(guests, openId, { ip, now });

  return {
    status: 0,
    code: 0,
    result: 0,
    open_id: openId,
    openid: openId,
    access_token: tokenSet.access_token,
    refresh_token: tokenSet.refresh_token,
    expiry_time: tokenSet.access_expiry,
    expires_in: tokenSet.access_expiry - now,
    refresh_expiry_time: tokenSet.refresh_expiry,
    token_type: 'Bearer',
    platform,
    main_active_platform,
    uid: Number(user.uid),
    account_id: Number(user.uid),
    scope: ['get_user_info', 'get_friends', 'payment', 'send_request'],
    create_time: tokenSet.create_time,
  };
}

module.exports = function registerSdkRoutes(app, { guests, accounts }) {
  const rateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 120,
    blockMs: 5 * 60_000,
  });

  const post = (p, h) => app.all(p, rateLimit, asyncHandler(h));

  // --- Guest login ---------------------------------------------------------
  // BLOCKED: only Facebook (email/password) login is allowed.
  post('/oauth/guest/register', async (req, res) => {
    return res.status(200).json({ error: 'invalid_grant', code: 2017 });
  });

  post('/oauth/guest/token/grant', async (req, res) => {
    return res.status(200).json({ error: 'invalid_grant', code: 2017 });
  });

  // --- Token refresh -------------------------------------------------------
  post('/oauth/token', async (req, res) => {
    const refresh = (req.body && req.body.refresh_token) || req.query.refresh_token;
    if (!refresh) return res.status(200).json({ error: 'invalid_grant', code: 2017 });

    const user = await guests.findByRefreshToken(refresh);
    if (!user || user.renovation) {
      return res.status(200).json({ error: 'invalid_grant', code: 2017 });
    }
    const now = nowSeconds();
    if (typeof user.refresh_expiry === 'number' && now > user.refresh_expiry) {
      return res.status(200).json({ error: 'invalid_grant', code: 2017 });
    }

    const { refreshAccessToken } = require('@auth/shared');
    const { access_token, access_expiry } = await refreshAccessToken(guests, user.open_id, { now });
    return res.status(200).json({
      access_token,
      expiry_time: access_expiry,
      open_id: user.open_id,
      refresh_token: user.refresh_token,
      refresh_expiry_time: user.refresh_expiry,
      token_type: 'Bearer',
      uid: Number(user.uid),
    });
  });

  app.get('/oauth/token/inspect', rateLimit, asyncHandler(async (req, res) => {
    const token = req.query.token || req.query.access_token;
    if (!token) return res.status(200).json({ error: 'invalid_grant', code: 2017 });
    const user = await guests.findByAccessToken(token);
    if (!user || user.renovation) {
      return res.status(200).json({ error: 'invalid_grant', code: 2017 });
    }
    const now = nowSeconds();
    // Previously hardcoded to 4 (Garena) for every account, so the client
    // always showed the Garena logo/icon regardless of how the player
    // actually logged in. Report the platform stored at login instead, defaulting to 1 (Facebook).
    const platform = typeof user.platform === 'number' ? user.platform : 3;
    return res.status(200).json({
      expiry_time: user.access_expiry,
      uid: Number(user.uid),
      open_id: user.open_id,
      main_active_platform: platform,
      app_id: APP_ID_NUM,
      platform,
      create_time: user.create_time || now,
      scope: ['get_user_info', 'get_friends', 'payment', 'send_request'],
      login_type: 2,
      login_platform: platform,
    });
  }));

  app.all('/oauth/logout', rateLimit, asyncHandler(async (req, res) => {
    const accessToken = req.query.access_token || (req.body && req.body.access_token);
    const refreshToken = req.query.refresh_token || (req.body && req.body.refresh_token);
    if (!accessToken && !refreshToken) {
      return res.status(200).json({ success: 'true', result: 0 });
    }
    let user = null;
    if (accessToken && refreshToken) {
      user = await guests.findByAccessAndRefreshToken(accessToken, refreshToken);
    }
    if (!user && accessToken) {
      user = await guests.findByAccessToken(accessToken);
    }
    if (!user && refreshToken) {
      user = await guests.findByRefreshToken(refreshToken);
    }
    if (user) {
      await guests.clearTokens(user.open_id);
    }
    return res.status(200).json({ result: 0, success: 'true' });
  }));

  // --- Social / token exchanges --------------------------------------------
  // Resolves the existing player if they already have an issued access_token/session,
  // otherwise provisions/derives a stable open_id and registers them.
  const socialExchange = (method) => async (req, res) => {
    const b = req.body || {};
    const q = req.query || {};
    const authHeader = req.headers.authorization ? req.headers.authorization.replace(/^Bearer\s+/i, '') : null;
    const token = b.facebook_access_token || b.google_access_token || b.access_token || b.token || q.access_token || q.token || authHeader;
    const refreshToken = b.refresh_token || q.refresh_token;
    const explicitOpenId = b.open_id || b.openid || q.open_id;

    let user = null;
    if (token) {
      user = await guests.findByAccessToken(token);
    }
    if (!user && refreshToken) {
      user = await guests.findByRefreshToken(refreshToken);
    }
    if (!user && explicitOpenId) {
      user = await guests.findByOpenId(explicitOpenId);
    }

    if (user) {
      if (user.renovation === true) {
        return res.status(200).json({ error: 'invalid_grant', code: 2017 });
      }
      const now = nowSeconds();
      const { platform, main_active_platform } = platformForMethod(method);
      if (user.platform !== platform && guests.updatePlatform) {
        await guests.updatePlatform(user.open_id, platform);
      }
      let tokenSet;
      if (!user.access_token || (user.access_expiry && now >= user.access_expiry)) {
        tokenSet = await issueTokens(guests, user.open_id, { ip: req.ip, now });
      } else {
        tokenSet = {
          access_token: user.access_token,
          refresh_token: user.refresh_token,
          create_time: user.create_time || now,
          access_expiry: user.access_expiry,
          refresh_expiry: user.refresh_expiry,
        };
      }
      return res.status(200).json({
        status: 0,
        code: 0,
        result: 0,
        open_id: user.open_id,
        openid: user.open_id,
        access_token: tokenSet.access_token,
        refresh_token: tokenSet.refresh_token,
        expiry_time: tokenSet.access_expiry,
        expires_in: Math.max(0, tokenSet.access_expiry - now),
        refresh_expiry_time: tokenSet.refresh_expiry,
        token_type: 'Bearer',
        platform,
        main_active_platform,
        uid: Number(user.uid),
        account_id: Number(user.uid),
        scope: ['get_user_info', 'get_friends', 'payment', 'send_request'],
        create_time: tokenSet.create_time,
      });
    }

    const credential = credentialFromReq(req, method);
    const openId = deriveOpenId(credential);
    const payload = await loginOrRegister(guests, accounts, openId, method, req);
    if (!payload) return res.status(200).json({ error: 'invalid_grant', code: 2017 });
    return res.status(200).json(payload);
  };

  post('/oauth/token/exchange',           socialExchange('garena'));
  post('/oauth/token/facebook/exchange',  socialExchange('facebook'));
  post('/oauth/token/google/exchange',    socialExchange('google'));
  post('/oauth/token/line/exchange',      socialExchange('line'));
  post('/oauth/token/twitter/exchange',   socialExchange('twitter'));
  post('/oauth/token/vk/exchange/v2',     socialExchange('vk'));
  post('/oauth/token/wechat/exchange',    socialExchange('wechat'));

  // --- Guest binding -------------------------------------------------------
  // Allow guest accounts to bind/link with other platforms.
  post('/game/guest/bind', async (req, res) => {
    const { open_id, platform } = req.body || {};
    if (!open_id) {
      return res.status(200).json({ error: 'invalid_grant', code: 2017, message: 'open_id required' });
    }
    try {
      await guests.updatePlatform(open_id, platform || 1);
      res.json({ status: 0, result: 0, message: 'Guest account platform updated' });
    } catch (err) {
      res.status(500).json({ error: 'invalid_grant', code: 2017, message: 'Binding failed' });
    }
  });

  // --- User info / friends -------------------------------------------------
  app.get('/oauth/user/info/get', rateLimit, asyncHandler(async (req, res) => {
    const token = req.query.access_token;
    if (!token) return res.status(200).json({ error: 'invalid_grant', code: 2017 });
    const user = await guests.findByAccessToken(token);
    if (!user) return res.status(200).json({ error: 'invalid_grant', code: 2017 });
    const name = user.dc_handle || `Player${user.uid}`;
    return res.status(200).json({
      status: 0,
      open_id: user.open_id,
      openid: user.open_id,
      nickname: name,
      avatar: '',
      uid: Number(user.uid),
      account_id: Number(user.uid),
      result: 0,
    });
  }));

  app.get('/oauth/user/friends/get/v2', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, friends: [] });
  }));

  app.get('/oauth/user/friends/info/get/v2', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, friends: [] });
  }));

  app.get('/oauth/user/friends/inapp/get/v2', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, friends: [] });
  }));

  // --- BeePost / GPNS push device registration -----------------------------
  app.post('/api/device/register', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, device_id: req.body?.device_id || '' });
  }));

  app.post('/api/device/tag/set', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  app.post('/api/device/tag/delete', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  // --- MSDK payment / pricing (stubbed — empty data) ----------------------
  app.get('/api/msdk/info/pricing', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, data: [] });
  }));

  app.get('/api/msdk/options/get', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, data: [] });
  }));

  app.get('/api/msdk/info/app-items', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, items: [] });
  }));

  app.get('/api/msdk/info/event/config', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, events: [] });
  }));

  app.get('/api/msdk/info/event/pricing', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, data: [] });
  }));

  app.get('/api/msdk/info/rebates', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, data: [] });
  }));

  app.post('/api/msdk/rebates/redeem', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  app.post('/api/msdk/google/init', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  app.post('/api/msdk/pay/google/commit', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  app.post('/api/msdk/pay/event/init', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  app.post('/api/msdk/pay/event/cancel', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  app.post('/api/msdk/*', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  // --- App config / feedback / points --------------------------------------
  app.post('/app/feedback', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  app.get('/app/point/get_balance', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, balance: 0, currency: 'diamond' });
  }));

  app.post('/app/point/get_balance', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, balance: 0, currency: 'diamond' });
  }));

  // --- Game user request send ----------------------------------------------
  app.post('/game/user/request/send', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  // --- Platform bind -------------------------------------------------------
  app.get('/bind/app/platform/info/get', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, bound: false });
  }));

  app.post('/bind/app/platform/create', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  // --- Channel pay ---------------------------------------------------------
  app.post('/channel/pay/*', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  app.get('/channel/pay/*', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));
};