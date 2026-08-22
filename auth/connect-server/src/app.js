'use strict';

const crypto = require('crypto');
const express = require('express');
const {
  config,
  logger,
  childForRequest,
  createSecurityHeaders,
} = require('@auth/shared');

const registerMiscRoutes = require('./routes/misc');
const registerOAuthRoutes = require('./routes/oauth');
const registerGraphRoutes = require('./routes/graph');
const registerSdkRoutes = require('./routes/sdk');
const { createAccountsRepo } = require('@auth/shared');

const SERVICE = 'connect-server';

function createApp({ guests, accounts }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.TRUST_PROXY);

  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(createSecurityHeaders({ isProduction: config.isProduction }));

  // Request context: correlation id and child logger.
  app.use((req, res, next) => {
    const reqId = req.get('X-Request-Id') || crypto.randomUUID();
    req.reqId = reqId;
    req.log = childForRequest(logger, req, { service: SERVICE, reqId });
    res.setHeader('X-Request-Id', reqId);
    const bodySummary = req.body && Object.keys(req.body).length ? JSON.stringify(req.body).slice(0, 300) : '';
    logger.info({ method: req.method, path: req.path, ip: req.ip, query: req.query, body: bodySummary }, 'incoming request');
    next();
  });

  const fs = require('fs');
  const path = require('path');
  const cdnCandidate1 = path.resolve(__dirname, '../../cdn');
  const cdnCandidate2 = path.resolve(__dirname, '../../../cdn');
  const CDN_DIR = fs.existsSync(cdnCandidate1) ? cdnCandidate1 : cdnCandidate2;
  app.use('/cdn', express.static(CDN_DIR));

  // Order matters: SDK routes must come BEFORE OAuth routes because both
  // register /oauth/token/facebook/exchange — the SDK stub serves the game
  // client's stubbed responses, while the OAuth handler expects a real FB token.
  registerMiscRoutes(app);
  registerSdkRoutes(app, { guests, accounts });
  registerOAuthRoutes(app, { guests });
  registerGraphRoutes(app, { guests });

  // 404 fallback.
  app.use((req, res) => {
    res
      .status(404)
      .type('text/html')
      .send(
        '<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 3.2 Final//EN">\n' +
          '<title>404 Not Found</title>\n' +
          '<h1>Not Found</h1>\n' +
          '<p>The requested URL was not found on the server. If you entered the URL manually please check your spelling and try again.</p>\n'
      );
  });

  // Global error handler.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const log = req.log || logger;
    log.error({ err }, 'unhandled request error');
    if (res.headersSent) return;
    res.status(500).json({ error: 'internal_error' });
  });

  return app;
}

module.exports = createApp;