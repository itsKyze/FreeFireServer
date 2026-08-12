'use strict';

// SDK compatibility routes for the Beetalk/Garena client (FreeFire).
//
// The game's SDK (see SDKConstants.smali) dials these paths against the
// connect host (the APK bakes PRODUCTION_HOST = http://169.58.152.247:5000):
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
// The production connect server is Discord-OAuth centric and 404s on all of
// these, which surfaces to the player as "Network Connection Error" (guest)
// or "Login failed, please try logging out first" (social). This stub serves
// a STABLE open_id per install so MajorLogin/MajorRegister on the login tier
// always find/create the same account (see scripts/connect_stub.js for the
// original rationale — hashing the forwarded token would mint a new account
// every session and break re-entry).

const { createRateLimiter, asyncHandler } = require('@auth/shared');

const APP_ID = '100067';
const OPEN_ID = 'sdk-' + APP_ID;
const ACCESS_TOKEN = 'stub-access-' + APP_ID;
const REFRESH_TOKEN = 'stub-refresh-' + APP_ID;
const UID = 100067;

// Map the login method to platform numbers the SDK expects.
function platformForMethod(method) {
  switch (method) {
    case 'facebook': return { platform: 1, main_active_platform: 1 };
    case 'google':   return { platform: 2, main_active_platform: 2 };
    case 'line':     return { platform: 3, main_active_platform: 3 };
    case 'garena':   return { platform: 4, main_active_platform: 4 };
    case 'guest':
    default:         return { platform: 0, main_active_platform: 4 };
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
  return 'garena';
}

function tokenResponse(method) {
  const now = Math.floor(Date.now() / 1000);
  const { platform, main_active_platform } = platformForMethod(method);
  return {
    status: 0,
    code: 0,
    result: 0,
    open_id: OPEN_ID,
    openid: OPEN_ID,
    access_token: ACCESS_TOKEN,
    refresh_token: REFRESH_TOKEN,
    expiry_time: now + 28800,
    expires_in: 28800,
    refresh_expiry_time: now + 2592000,
    token_type: 'Bearer',
    platform,
    main_active_platform,
    uid: UID,
    account_id: UID,
    scope: ['get_user_info', 'get_friends', 'payment', 'send_request'],
  };
}

module.exports = function registerSdkRoutes(app, { guests }) {
  void guests; // the stub is stateless; kept for parity with the other routers
  const rateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 120,
    blockMs: 5 * 60_000,
  });

  const post = (p, h) => app.all(p, rateLimit, asyncHandler(h));

  // --- Guest login ---------------------------------------------------------
  post('/oauth/guest/register', (req, res) => {
    return res.status(200).json(tokenResponse('guest'));
  });

  post('/oauth/guest/token/grant', (req, res) => {
    return res.status(200).json(tokenResponse('guest'));
  });

  // --- Token refresh / inspect (stubbed — always returns valid) -----------
  post('/oauth/token', (req, res) => {
    const now = Math.floor(Date.now() / 1000);
    return res.status(200).json({
      access_token: ACCESS_TOKEN,
      expiry_time: now + 28800,
      open_id: OPEN_ID,
      refresh_token: REFRESH_TOKEN,
      refresh_expiry_time: now + 2592000,
      token_type: 'Bearer',
      uid: UID,
    });
  });

  app.get('/oauth/token/inspect', rateLimit, asyncHandler((req, res) => {
    const now = Math.floor(Date.now() / 1000);
    return res.status(200).json({
      expiry_time: now + 28800,
      uid: UID,
      open_id: OPEN_ID,
      main_active_platform: 4,
      app_id: 100067,
      platform: 4,
      create_time: now,
      scope: ['get_user_info', 'get_friends', 'payment', 'send_request'],
      login_type: 2,
      login_platform: 4,
    });
  }));

  app.get('/oauth/logout', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ success: 'true', result: 0 });
  }));

  // --- Social / token exchanges --------------------------------------------
  post('/oauth/token/exchange', (req, res) => {
    return res.status(200).json(tokenResponse('garena'));
  });

  post('/oauth/token/facebook/exchange', (req, res) => {
    return res.status(200).json(tokenResponse('facebook'));
  });

  post('/oauth/token/google/exchange', (req, res) => {
    return res.status(200).json(tokenResponse('google'));
  });

  post('/oauth/token/line/exchange', (req, res) => {
    return res.status(200).json(tokenResponse('line'));
  });

  post('/oauth/token/twitter/exchange', (req, res) => {
    return res.status(200).json(tokenResponse('twitter'));
  });

  post('/oauth/token/vk/exchange/v2', (req, res) => {
    return res.status(200).json(tokenResponse('vk'));
  });

  post('/oauth/token/wechat/exchange', (req, res) => {
    return res.status(200).json(tokenResponse('wechat'));
  });

  // --- Guest binding -------------------------------------------------------
  post('/game/guest/bind', (req, res) => {
    return res.status(200).json({ status: 0, result: 0, open_id: OPEN_ID });
  });

  // --- User info / friends -------------------------------------------------
  app.get('/oauth/user/info/get', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({
      status: 0,
      open_id: OPEN_ID,
      openid: OPEN_ID,
      nickname: 'Player',
      avatar: '',
      uid: UID,
      account_id: UID,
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
  // The APK's BeePostRuntimeConfig (getBaseUrl()) points to this host for
  // /api/device/register, /api/device/tag/set, /api/device/tag/delete.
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
  // The APK calls these via SDKConstants.getRootPayAPIUrl() paths:
  //   getChannelsGetUrl()       → /api/msdk/info/pricing
  //   getChannelsGetUrlV1()     → /api/msdk/options/get
  //   getPaymentItems()         → /api/msdk/info/app-items
  //   getEventConfig()          → /api/msdk/info/event/config
  //   getEventPricing()         → /api/msdk/info/event/pricing
  //   getRedeemURL()            → /api/msdk/rebates/redeem
  //   getRebateOptionsUrl()     → /api/msdk/info/rebates
  //   getInitGooglePayUrl()     → /api/msdk/google/init
  //   getGoogleCommitPayUrl()   → /api/msdk/pay/google/commit
  //   getPayEventInit()         → /api/msdk/pay/event/init
  //   getPayEventCancel()       → /api/msdk/pay/event/cancel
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

  // Catch-all POST for any /api/msdk/* route we haven't explicitly stubbed.
  app.post('/api/msdk/*', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  // --- App config / feedback / points --------------------------------------
  // getAppConfigURL()      → /app/info/get  (already handled by misc.js)
  // getFeedbackServerUrl() → /app/feedback
  // getPointBalanceURL()   → /app/point/get_balance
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
  // getServerSendRequest() → /game/user/request/send
  app.post('/game/user/request/send', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  // --- Platform bind -------------------------------------------------------
  // getAppPlatformBindInfoURL() → /bind/app/platform/info/get
  // getAppPlatformBindCreateURL() → /bind/app/platform/create
  app.get('/bind/app/platform/info/get', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0, bound: false });
  }));

  app.post('/bind/app/platform/create', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  // --- Channel pay ---------------------------------------------------------
  // getChannelPayUrl() → /channel/pay/%d/%s
  app.post('/channel/pay/*', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));

  app.get('/channel/pay/*', rateLimit, asyncHandler((req, res) => {
    return res.status(200).json({ status: 0, result: 0 });
  }));
};
