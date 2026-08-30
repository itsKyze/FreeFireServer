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
const registerShopRoutes = require('./routes/shop');
const registerFrontendRoutes = require('./routes/frontend');
const registerAdminRoutes = require('./routes/admin');
const { createHealthRouter } = require('./routes/health');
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

function createApp({ guests, accounts, pairings, keys, sessions, otpCodes, redeem, shop, storeHandle }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.TRUST_PROXY);

  // Security Headers Middleware
  app.use(createSecurityHeaders({ isProduction: config.isProduction }));
  app.use((req, res, next) => {
    res.setHeader('Content-Security-Policy', CSP_HEADER);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Download-Options', 'noopen');
    next();
  });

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

  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(express.json({ limit: '1mb' }));

  // Request context.
  app.use((req, res, next) => {
    const reqId = req.get('X-Request-Id') || crypto.randomUUID();
    req.reqId = reqId;
    req.log = childForRequest(logger, req, { service: SERVICE, reqId });
    res.setHeader('X-Request-Id', reqId);
    next();
  });

  // Serve static assets with strict permissions, no directory listing, and immutable cache
  app.use('/static', express.static(STATIC_DIR, {
    maxAge: '1h',
    fallthrough: false,
    index: false,
    dotfiles: 'deny',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    }
  }));

  // Handle static missing files gracefully
  app.use('/static', (err, req, res, next) => {
    if (err) {
      return res.status(404).type('text/html').send('<!DOCTYPE html><html><head><title>404 Not Found</title></head><body><h1>404 Not Found</h1><p>The requested static file was not found.</p></body></html>');
    }
    next();
  });

  // Serve CDN assets — /cdn, /assets, and /downloads all map to the cdn/ folder
  const cdnCandidates = [
    path.resolve('/app/cdn'),
    path.resolve(__dirname, '../../../cdn'),
    path.resolve(__dirname, '../../cdn'),
    path.resolve(__dirname, '../cdn'),
    path.resolve(process.cwd(), 'cdn')
  ];
  const CDN_DIR = cdnCandidates.find(c => fs.existsSync(c)) || path.resolve(__dirname, '../../../cdn');
  
  const cdnStaticOpts = {
    maxAge: '1d',
    index: false,
    dotfiles: 'deny',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    }
  };

  app.use('/cdn', express.static(CDN_DIR, cdnStaticOpts));
  app.use('/assets', express.static(path.join(CDN_DIR, 'assets'), cdnStaticOpts));
  app.use('/downloads', express.static(path.join(CDN_DIR, 'downloads'), cdnStaticOpts));

  // Smart asset fallback for /assets and /downloads
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (!req.path.startsWith('/assets/') && !req.path.startsWith('/downloads/') && !req.path.startsWith('/cdn/')) {
      return next();
    }
    const cleanPath = path.normalize(decodeURIComponent(req.path.replace(/^\/+/, ''))).replace(/^(\.\.(\/|\\|$))+/, '');
    const candidates = [
      path.join(CDN_DIR, cleanPath),
      path.join(CDN_DIR, 'assets', cleanPath.replace(/^assets[\\/]/, '')),
      path.join(CDN_DIR, 'downloads', cleanPath.replace(/^downloads[\\/]/, ''))
    ];
    for (const p of candidates) {
      // Ensure resolved path stays strictly within CDN_DIR
      const resolvedP = path.resolve(p);
      if (resolvedP.startsWith(path.resolve(CDN_DIR)) && fs.existsSync(resolvedP) && fs.statSync(resolvedP).isFile()) {
        return res.sendFile(resolvedP);
      }
    }
    next();
  });

  // Health and Readiness probe endpoint
  app.use('/health', createHealthRouter({ storeHandle }));

  // Core Auth & Microservice routes
  registerMiscRoutes(app);
  registerLegalRoutes(app);
  registerPairRoutes(app, { pairings });
  registerDialogRoutes(app, { pairings });
  registerDiscordRoutes(app, { guests, accounts, pairings, keys });

  // Admin Panel APIs
  registerAdminRoutes(app, { guests, accounts, keys, pairings, redeem, shop });

  // Frontend API & Static Pages
  registerApiRoutes(app, { guests, accounts, keys, pairings, sessions, otpCodes, redeem });
  registerShopRoutes(app, { shop, guests, accounts, sessions });
  registerFrontendRoutes(app);

  // 404 fallback (clean and sanitized).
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

  // Global error handler (Masks internal stack traces and secrets from external clients).
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const log = req.log || logger;
    log.error({ err }, 'unhandled request error');
    if (res.headersSent) return;
    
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
