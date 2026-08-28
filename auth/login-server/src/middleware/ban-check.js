'use strict';

// Ban-check middleware
// ====================
// Extracts the bearer access-token from each authenticated request, validates
// it, and blocks the request with 403 if the account is banned.
//
// Usage — mount before any route that requires authentication:
//   const { requireAuth, optionalBanCheck } = require('./middleware/ban-check');
//   app.use('/api/account', requireAuth(guests));
//
// requireAuth(guests)
//   — Full authentication gate. Returns 401 if no valid token, 403 if banned.
//   — Attaches `req.authUser` (the guests row) for downstream handlers.
//
// optionalBanCheck(guests)
//   — Softer variant: passes through unauthenticated requests, but still
//     blocks banned accounts that do present a token.

const { validateAccessToken } = require('@auth/shared');

/**
 * Extract the bearer token from the Authorization header or a query/body param.
 */
function extractToken(req) {
  const authHeader = req.get('Authorization') || '';
  if (authHeader.startsWith('Bearer ')) return authHeader.slice(7).trim();
  // Fallback: some game-client paths pass the token in the body or query.
  return (req.body && req.body.access_token) ||
         (req.query && req.query.access_token) ||
         null;
}

/**
 * Respond with a ban error. Produces JSON or HTML depending on Accept header.
 */
function sendBanned(req, res) {
  const log = req.log || console;
  log.warn({ open_id: req.authUser && req.authUser.open_id }, 'banned account attempted request');
  if ((req.get('Accept') || '').includes('text/html')) {
    return res
      .status(403)
      .type('html')
      .send(
        '<!DOCTYPE html><html><head><title>Account Banned</title></head>' +
        '<body><h1>403 Forbidden</h1><p>Your account has been suspended. ' +
        'Contact support if you believe this is an error.</p></body></html>'
      );
  }
  return res.status(403).json({
    error:   'account_banned',
    message: 'Your account has been suspended.',
  });
}

/**
 * Full authentication gate.
 * — 401 if token is missing / invalid / expired.
 * — 403 if the account is banned.
 * — Sets req.authUser on success.
 */
function requireAuth(guests) {
  return async function banCheckMiddleware(req, res, next) {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'unauthorized', message: 'Authentication required.' });
    }

    const result = await validateAccessToken(guests, token);
    if (!result.ok) {
      const statusMap = { missing: 401, unknown: 401, expired: 401, renovation: 403 };
      const status = statusMap[result.reason] || 401;
      return res.status(status).json({ error: result.reason, message: 'Authentication failed.' });
    }

    req.authUser = result.user;

    if (result.user.renovation === true) {
      return sendBanned(req, res);
    }

    next();
  };
}

/**
 * Soft ban-check — only blocks accounts that are banned AND present a token.
 * Unauthenticated requests pass through unchanged.
 * Sets req.authUser if a valid token is provided.
 */
function optionalBanCheck(guests) {
  return async function optionalBanCheckMiddleware(req, res, next) {
    const token = extractToken(req);
    if (!token) return next();

    const result = await validateAccessToken(guests, token);
    if (!result.ok) return next(); // let the route handle invalid tokens

    req.authUser = result.user;

    if (result.user.renovation === true) {
      return sendBanned(req, res);
    }

    next();
  };
}

module.exports = { requireAuth, optionalBanCheck, extractToken };
