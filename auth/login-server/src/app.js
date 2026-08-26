'use strict';

const crypto = require('crypto');
const express = require('express');
const {
  config,
  logger,
  childForRequest,
  createSecurityHeaders,
} = require('@auth/shared');

const fs = require('fs');
const path = require('path');
const registerMiscRoutes = require('./routes/misc');
const registerDialogRoutes = require('./routes/dialog');
const registerDiscordRoutes = require('./routes/discord');
const registerLegalRoutes = require('./routes/legal');
const registerPairRoutes = require('./routes/pair');
const registerApiRoutes = require('./routes/api');
const registerFrontendRoutes = require('./routes/frontend');
const registerAdminRoutes = require('./routes/admin');
const renderErrorPage = require('./views/error');

const STATIC_DIR = path.join(__dirname, '..', 'static');

const SERVICE = 'login-server';

// CSP configured to allow Google Fonts, jsDelivr (remixicon), hCaptcha, Cloudflare Insights, and frontend scripts/styles
const CSP_HEADER = [
  "default-src 'self' https: data: blob:",
  "base-uri 'self'",
  "frame-ancestors 'self'",
  "img-src 'self' data: https: blob:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net https://*.hcaptcha.com",
  "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://hcaptcha.com https://*.hcaptcha.com https://fonts.googleapis.com https://static.cloudflareinsights.com",
  "frame-src 'self' https://hcaptcha.com https://*.hcaptcha.com",
  "connect-src 'self' https: http: https://cloudflareinsights.com",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

function createApp({ guests, accounts, pairings, keys }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.TRUST_PROXY);

  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(createSecurityHeaders({ isProduction: config.isProduction }));
  app.use((req, res, next) => {
    res.setHeader('Content-Security-Policy', CSP_HEADER);
    next();
  });

  // Request context.
  app.use((req, res, next) => {
    const reqId = req.get('X-Request-Id') || crypto.randomUUID();
    req.reqId = reqId;
    req.log = childForRequest(logger, req, { service: SERVICE, reqId });
    res.setHeader('X-Request-Id', reqId);
    next();
  });

  // Serve the polling script under /static/.
  app.use('/static', express.static(STATIC_DIR, {
    maxAge: '1h',
    fallthrough: false,
    index: false,
  }));

  // Serve CDN assets — /cdn, /assets, and /downloads all map to the cdn/ folder
  const cdnCandidates = [
    path.resolve('/app/cdn'),
    path.resolve(__dirname, '../../../cdn'),
    path.resolve(__dirname, '../../cdn'),
    path.resolve(__dirname, '../cdn'),
    path.resolve(process.cwd(), 'cdn')
  ];
  const CDN_DIR = cdnCandidates.find(c => fs.existsSync(c)) || path.resolve(__dirname, '../../../cdn');
  app.use('/cdn', express.static(CDN_DIR));
  app.use('/assets', express.static(path.join(CDN_DIR, 'assets')));
  app.use('/downloads', express.static(path.join(CDN_DIR, 'downloads')));

  // Smart asset fallback for /assets and /downloads
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (!req.path.startsWith('/assets/') && !req.path.startsWith('/downloads/') && !req.path.startsWith('/cdn/')) {
      return next();
    }
    const cleanPath = decodeURIComponent(req.path.replace(/^\/+/, ''));
    const candidates = [
      path.join(CDN_DIR, cleanPath),
      path.join(CDN_DIR, 'assets', cleanPath.replace(/^assets[\\/]/, '')),
      path.join(CDN_DIR, 'downloads', cleanPath.replace(/^downloads[\\/]/, ''))
    ];
    for (const p of candidates) {
      if (fs.existsSync(p) && fs.statSync(p).isFile()) {
        return res.sendFile(path.resolve(p));
      }
    }
    next();
  });

  // Core Auth & Microservice routes
  registerMiscRoutes(app);
  registerLegalRoutes(app);
  registerPairRoutes(app, { pairings });
  registerDialogRoutes(app, { pairings });
  registerDiscordRoutes(app, { guests, accounts, pairings, keys });

  // Frontend API & Static Pages
  registerApiRoutes(app, { guests, accounts, keys, pairings });
  registerFrontendRoutes(app);

  // Admin Panel
  registerAdminRoutes(app, { guests, accounts, keys, pairings });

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
    // If the client asked for JSON, respond in kind; otherwise render the
    // generic error page.
    const acceptsHtml = (req.get('Accept') || '').includes('text/html');
    if (acceptsHtml) {
      return res.status(500).type('html').send(renderErrorPage({
        title: 'Something went wrong',
        message: 'An unexpected error occurred. Please try again.',
      }));
    }
    res.status(500).json({ error: 'internal_error' });
  });

  return app;
}

module.exports = createApp;
