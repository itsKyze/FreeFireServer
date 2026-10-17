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

  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(express.json({ limit: '1mb' }));
  app.use(createSecurityHeaders({ isProduction: config.isProduction }));

  // ── Web Application Firewall & Directory Traversal Shield ──
  app.use((req, res, next) => {
    const rawUrl = req.url || '';
    let decodedPath = '';
    try {
      decodedPath = decodeURIComponent(req.path || '');
    } catch {
      return res.status(400).type('text/html').send('<!DOCTYPE html><html><head><title>400 Bad Request</title></head><body><h1>400 Bad Request</h1><p>Malformed URI sequence.</p></body></html>');
    }

    const lowerPath = decodedPath.toLowerCase();

    // 1. Block Null Bytes & Path Traversal
    if (
      rawUrl.includes('\0') ||
      rawUrl.includes('%00') ||
      decodedPath.includes('\0') ||
      decodedPath.includes('..') ||
      rawUrl.includes('..') ||
      rawUrl.includes('%2e%2e') ||
      rawUrl.includes('%2E%2E')
    ) {
      return res.status(400).type('text/html').send('<!DOCTYPE html><html><head><title>400 Bad Request</title></head><body><h1>400 Bad Request</h1><p>Invalid request path.</p></body></html>');
    }

    // 2. Block Hidden / Sensitive Files & Environment configurations
    if (
      /(?:^|\/)\.(?!well-known)/.test(decodedPath) ||
      /(?:^|\/)(?:\.env|\.git|\.aws|\.ssh|\.htaccess|\.htpasswd|web\.config|package\.json|package-lock\.json|docker-compose|id_rsa|database\.yml)/i.test(decodedPath)
    ) {
      return res.status(404).type('text/html').send('<!DOCTYPE html><html><head><title>404 Not Found</title></head><body><h1>404 Not Found</h1><p>The requested resource was not found on this server.</p></body></html>');
    }

    // 3. Block Known Automated Exploit Probes & Vulnerability Scanners
    if (
      /(?:\.php|\.asp|\.aspx|\.jsp|\.cgi|\.env|\.sql|\.bak|\.old|\.swp)$/i.test(decodedPath) ||
      /^(?:\/wp-|\/phpmyadmin|\/pma|\/mysql|\/adminer|\/actuator|\/swagger|\/cgi-bin|\/eval-stdin)/i.test(lowerPath)
    ) {
      return res.status(404).type('text/html').send('<!DOCTYPE html><html><head><title>404 Not Found</title></head><body><h1>404 Not Found</h1><p>The requested URL was not found on this server.</p></body></html>');
    }

    // 4. Block Direct Directory Browsing of static asset directories
    if (['/static', '/static/', '/cdn', '/cdn/', '/assets', '/assets/', '/downloads', '/downloads/'].includes(lowerPath)) {
      return res.status(404).type('text/html').send('<!DOCTYPE html><html><head><title>404 Not Found</title></head><body><h1>404 Not Found</h1><p>The requested URL was not found on this server.</p></body></html>');
    }

    next();
  });

  // Request context: correlation id and child logger.
  app.use((req, res, next) => {
    const reqId = req.get('X-Request-Id') || crypto.randomUUID();
    req.reqId = reqId;
    req.log = childForRequest(logger, req, { service: SERVICE, reqId });
    res.setHeader('X-Request-Id', reqId);
    
    // Mask credentials in the request log. access_token / token arrive in the query
    // string (/oauth/token/inspect, /bind/app/platform/info/get, /api/msdk/...), and
    // logging them in full lets anyone with log access replay the session.
    const SENSITIVE_KEY = /(token|secret|password|passwd|session_key|access_key|api_key)/i;
    const mask = (obj) => {
      const out = { ...obj };
      for (const k of Object.keys(out)) {
        const v = out[k];
        if (SENSITIVE_KEY.test(k) && typeof v === 'string' && v.length > 0) {
          out[k] = v.length > 8 ? `${v.slice(0, 6)}…[redacted ${v.length}]` : '[REDACTED]';
        }
      }
      return out;
    };
    let bodySummary = '';
    if (req.body && typeof req.body === 'object' && Object.keys(req.body).length) {
      bodySummary = JSON.stringify(mask(req.body)).slice(0, 300);
    }
    logger.info({ method: req.method, path: req.path, ip: req.ip, query: mask(req.query || {}), body: bodySummary }, 'incoming request');
    next();
  });

  const fs = require('fs');
  const path = require('path');
  const cdnCandidate1 = path.resolve(__dirname, '../../cdn');
  const cdnCandidate2 = path.resolve(__dirname, '../../../cdn');
  const CDN_DIR = fs.existsSync(cdnCandidate1) ? cdnCandidate1 : cdnCandidate2;
  app.use('/cdn', express.static(CDN_DIR, {
    maxAge: '1d',
    index: false,
    dotfiles: 'deny',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    }
  }));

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