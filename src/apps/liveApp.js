const path = require('path');
const express = require('express');
const { createBaseApp, finalizeApp } = require('./base');

// live server (port 3000): only the /live version endpoint (ver.php). Its
// server_url response redirects the client to the login server (port 3001).
module.exports = function createLiveApp() {
  const app = createBaseApp();
  const versionRouter = require('../routes/version');

  // Serve static CDN files locally and under cdn.11-eleven.xyz
  const cdnPath = path.resolve(__dirname, '../../cdn');
  const fs = require('fs');

  app.use('/assets', express.static(path.join(cdnPath, 'assets')));
  app.use('/downloads', express.static(path.join(cdnPath, 'downloads')));
  app.use('/resources', express.static(path.join(cdnPath, 'downloads')));
  app.use('/resources', express.static(path.join(cdnPath, 'assets')));
  app.use('/live/ABHotUpdates', express.static(path.join(cdnPath, 'live', 'ABHotUpdates')));
  app.use('/common', express.static(path.join(cdnPath, 'common')));
  app.use('/cdn', express.static(cdnPath));
  app.use(express.static(cdnPath));

  // Smart fallback lookup for static assets inside cdn/ (handles hyphens, underscores, etc.)
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();

    const cleanPath = decodeURIComponent(req.path.replace(/^\/+/, ''));
    if (!cleanPath) return next();

    const searchPaths = [
      path.join(cdnPath, cleanPath),
      path.join(cdnPath, 'assets', cleanPath.replace(/^assets[\\/]/, '')),
      path.join(cdnPath, 'live', cleanPath.replace(/^live[\\/]/, '')),
      path.join(cdnPath, 'common', cleanPath.replace(/^common[\\/]/, '')),
      path.join(cdnPath, 'downloads', cleanPath.replace(/^downloads[\\/]/, ''))
    ];

    // Add hyphen <-> underscore variants
    const variants = [];
    for (const sp of searchPaths) {
      variants.push(sp);
      const dir = path.dirname(sp);
      const file = path.basename(sp);
      if (file.includes('-')) {
        variants.push(path.join(dir, file.replace(/-/g, '_')));
      }
      if (file.includes('_')) {
        variants.push(path.join(dir, file.replace(/_/g, '-')));
      }
    }

    for (const vPath of variants) {
      try {
        if (fs.existsSync(vPath) && fs.statSync(vPath).isFile()) {
          return res.sendFile(path.resolve(vPath));
        }
      } catch (_) {}
    }

    next();
  });

  // Serve the version/update endpoint on BOTH paths: the client requests the
  // bare /ver.php on the live server, and /live/ver.php stays for compatibility.
  app.use('/live', versionRouter);
  app.use(versionRouter);

  // CDN 404 — return S3-style XML error for missing assets
  app.use((req, res) => {
    const key = req.path.replace(/^\//, '');
    const requestId = require('crypto').randomBytes(16).toString('hex').toUpperCase();
    const hostId   = require('crypto').randomBytes(48).toString('base64').replace(/[+/=]/g, '').slice(0, 64);
    res.status(404).type('application/xml').send(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<Error>\n' +
      '  <Code>NoSuchKey</Code>\n' +
      '  <Message>The specified key does not exist.</Message>\n' +
      `  <RequestId>${requestId}</RequestId>\n` +
      `  <HostId>${hostId}</HostId>\n` +
      `  <Key>${key}</Key>\n` +
      '</Error>\n'
    );
  });
  return finalizeApp(app, 'live');
};

