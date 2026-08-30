'use strict';

const config = require('./config');
const { logger, childForRequest } = require('./logger');
const mongo = require('./mongo');
const store = require('./store');
const ids = require('./ids');
const tokens = require('./tokens');
const signedRequest = require('./signed-request');
const oauthState = require('./oauth-state');
const { createRateLimiter } = require('./rate-limit');
const { createSecurityHeaders } = require('./security-headers');
const httpErrors = require('./http-errors');
const { createGuestsRepo } = require('./repositories/guests');
const { createAccountsRepo } = require('./repositories/accounts');
const { createPairingsRepo } = require('./repositories/pairings');
const { createKeysRepo } = require('./repositories/keys');
const password = require('./password');
const auditLog = require('./audit-log');
const { createAuditLogRepoPg } = require('./repositories/audit-log.pg');
const { createSessionsRepoPg, createSessionsRepoMemory } = require('./repositories/sessions.pg');
const { createOtpCodesRepoPg, createOtpCodesRepoMemory } = require('./repositories/otp-codes.pg');
const { createRedeemRepoPg } = require('./repositories/redeem.pg');
const { createShopRepoPg } = require('./repositories/shop.pg');
const { sendDiscordWebhook, webhookNotifier } = require('./webhook-notifier');

// Factory: picks PG or memory implementation based on the store handle.
function createAuditLogRepo(handle) {
  if (handle && handle.backend === 'pg') return createAuditLogRepoPg({ pool: handle.pool, schema: handle.schema });
  // Mongo path: audit to logger only (no audit table on Mongo). Return a no-op repo.
  return {
    append: async () => {},
    query:  async () => [],
  };
}

function createSessionsRepo(handle) {
  if (handle && handle.backend === 'pg') return createSessionsRepoPg({ pool: handle.pool, schema: handle.schema });
  return createSessionsRepoMemory();
}

function createOtpCodesRepo(handle) {
  if (handle && handle.backend === 'pg') return createOtpCodesRepoPg({ pool: handle.pool, schema: handle.schema });
  return createOtpCodesRepoMemory();
}

function createRedeemRepo(handle) {
  if (handle && handle.backend === 'pg') return createRedeemRepoPg({ pool: handle.pool, schema: handle.schema });
  return {
    createCode: async () => { throw new Error('Redeem codes require PostgreSQL'); },
    getCode: async () => null,
    redeemCode: async () => ({ success: false, reason: 'UNSUPPORTED', message: 'Not supported on Mongo' }),
    listCodes: async () => [],
    getUserRedemptions: async () => [],
  };
}

function createShopRepo(handle) {
  if (handle && handle.backend === 'pg') return createShopRepoPg({ pool: handle.pool, schema: handle.schema });
  return {
    listActivePackages: async () => [],
    getPackageById: async () => null,
    lookupPlayer: async () => null,
    createOrder: async () => { throw new Error('Shop requires PostgreSQL'); },
    getOrderById: async () => null,
    processOrderPayment: async () => ({ success: false, reason: 'UNSUPPORTED' }),
    listOrders: async () => [],
  };
}

module.exports = {
  config,
  logger,
  childForRequest,
  mongo,
  store,

  // ids
  generateOpenId: ids.generateOpenId,
  nextUid: ids.nextUid,
  withUidRetry: ids.withUidRetry,
  FIRST_UID: ids.FIRST_UID,

  // tokens
  generateToken: tokens.generateToken,
  issueTokens: tokens.issueTokens,
  refreshAccessToken: tokens.refreshAccessToken,
  validateAccessToken: tokens.validateAccessToken,
  validateRefreshToken: tokens.validateRefreshToken,
  ACCESS_TTL_SECONDS: tokens.ACCESS_TTL_SECONDS,
  REFRESH_TTL_SECONDS: tokens.REFRESH_TTL_SECONDS,
  nowSeconds: tokens.nowSeconds,

  // signed_request
  buildSignedRequest: signedRequest.buildSignedRequest,
  verifySignedRequest: signedRequest.verifySignedRequest,
  base64UrlNoPad: signedRequest.base64UrlNoPad,

  // oauth state
  signState: oauthState.signState,
  verifyState: oauthState.verifyState,

  // middleware / errors
  createRateLimiter,
  createSecurityHeaders,
  oauthInvalidGrant: httpErrors.oauthInvalidGrant,
  graphOAuthError: httpErrors.graphOAuthError,
  asyncHandler: httpErrors.asyncHandler,

  // repositories
  createGuestsRepo,
  createAccountsRepo,
  createPairingsRepo,
  createKeysRepo,
  createAuditLogRepo,
  createSessionsRepo,
  createOtpCodesRepo,
  createRedeemRepo,
  createShopRepo,

  // password hashing
  hashPassword: password.hashPassword,
  verifyPassword: password.verifyPassword,

  // email service (Resend)
  email: require('./email'),

  // audit log service
  auditLog,

  // webhook alerts & notifications
  sendDiscordWebhook,
  webhookNotifier,
};
