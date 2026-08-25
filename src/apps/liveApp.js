const path = require('path');
const express = require('express');
const https = require('https');
const fs = require('fs');
const crypto = require('crypto');
const { createBaseApp, finalizeApp } = require('./base');

function send404Xml(reqPath, res) {
  if (res.headersSent) return;
  const key = reqPath.replace(/^\//, '');
  const requestId = crypto.randomBytes(16).toString('hex').toUpperCase();
  const hostId = crypto.randomBytes(48).toString('base64').replace(/[+/=]/g, '').slice(0, 64);
  try {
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
  } catch (_) {}
}

// live server (port 3000): serves version info (ver.php) and static asset bundles
module.exports = function createLiveApp() {
  const app = createBaseApp();
  const versionRouter = require('../routes/version');
  const cdnPath = path.resolve(__dirname, '../../cdn');

  // 1. Static mounts for local files
  app.use('/assets', express.static(path.join(cdnPath, 'assets')));
  app.use('/downloads', express.static(path.join(cdnPath, 'downloads')));
  app.use('/resources', express.static(path.join(cdnPath, 'downloads')));
  app.use('/resources', express.static(path.join(cdnPath, 'assets')));
  app.use('/live/ABHotUpdates', express.static(path.join(cdnPath, 'live', 'ABHotUpdates')));
  app.use('/common', express.static(path.join(cdnPath, 'common')));
  app.use('/cdn', express.static(cdnPath));
  app.use(express.static(cdnPath));

  // 2. Smart local file lookup with hyphen/underscore variants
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

    const variants = [];
    for (const sp of searchPaths) {
      variants.push(sp);
      const dir = path.dirname(sp);
      const file = path.basename(sp);
      if (file.includes('-')) variants.push(path.join(dir, file.replace(/-/g, '_')));
      if (file.includes('_')) variants.push(path.join(dir, file.replace(/_/g, '-')));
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

  // 3. Version / update endpoint (ver.php)
  app.use('/live', versionRouter);
  app.use(versionRouter);

  // 4. On-demand proxy & cache for ABHotUpdates / optional resource bundles
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();

    const rawPath = decodeURIComponent(req.path);
    if (
      rawPath.startsWith('/live/ABHotUpdates/') ||
      rawPath.startsWith('/ABHotUpdates/') ||
      rawPath.includes('optional') ||
      rawPath.includes('gameassetbundles') ||
      rawPath.includes('fileinfo')
    ) {
      let relativePath = rawPath;
      if (relativePath.startsWith('/live/ABHotUpdates/')) {
        relativePath = relativePath.slice('/live/ABHotUpdates/'.length);
      } else if (relativePath.startsWith('/ABHotUpdates/')) {
        relativePath = relativePath.slice('/ABHotUpdates/'.length);
      } else {
        relativePath = relativePath.replace(/^\/+/, '');
      }

      const localSavePath = path.join(cdnPath, 'live', 'ABHotUpdates', relativePath);

      // Fast check: if file already exists locally, send it
      try {
        if (fs.existsSync(localSavePath) && fs.statSync(localSavePath).isFile()) {
          return res.sendFile(path.resolve(localSavePath));
        }
      } catch (_) {}

      // Fallback check: if requested version of an optional package doesn't exist locally,
      // check if an alternative local version exists (e.g. 282 for optionalclothres)
      const optionalMatch = relativePath.match(/^android\/optional\/([^\/]+)\/([^\/]+)\/(.+)$/);
      const tryLocalFallback = () => {
        if (optionalMatch) {
          const [, pkg, , subPath] = optionalMatch;
          const pkgDir = path.join(cdnPath, 'live', 'ABHotUpdates', 'android', 'optional', pkg);
          try {
            if (fs.existsSync(pkgDir) && fs.statSync(pkgDir).isDirectory()) {
              const availableVersions = fs.readdirSync(pkgDir).filter((v) => {
                const sub = path.join(pkgDir, v, subPath);
                return fs.existsSync(sub) && fs.statSync(sub).isFile();
              });
              if (availableVersions.length > 0) {
                // Use highest or first available local version
                const chosen = availableVersions.sort((a, b) => Number(b) - Number(a))[0];
                const fallbackFile = path.join(pkgDir, chosen, subPath);
                return res.sendFile(path.resolve(fallbackFile));
              }
            }
          } catch (_) {}
        }
        return false;
      };

      const upstreamHosts = [
        'dl.cdn.freefiremobile.com',
        'dl-core.cdn.freefiremobile.com',
        'dl.dir.freefiremobile.com'
      ];

      const forwardHeaders = {};
      if (req.headers['range']) forwardHeaders['range'] = req.headers['range'];
      if (req.headers['if-none-match']) forwardHeaders['if-none-match'] = req.headers['if-none-match'];

      const tryFetchFromHost = (hostIndex) => {
        if (hostIndex >= upstreamHosts.length) {
          if (!tryLocalFallback()) {
            send404Xml(req.path, res);
          }
          return;
        }

        const host = upstreamHosts[hostIndex];
        const options = {
          hostname: host,
          port: 443,
          path: `/live/ABHotUpdates/${relativePath}`,
          method: req.method,
          headers: {
            'User-Agent': 'UnityPlayer/2019.4.24f1 (UnityWebRequest/1.0, libcurl/7.75.0-DEV)',
            ...forwardHeaders
          },
          timeout: 15000
        };

        const proxyReq = https.request(options, (upstreamRes) => {
          if (res.headersSent) return;

          if (upstreamRes.statusCode === 200 || upstreamRes.statusCode === 206 || upstreamRes.statusCode === 304) {
            res.status(upstreamRes.statusCode);
            for (const [k, v] of Object.entries(upstreamRes.headers)) {
              res.setHeader(k, v);
            }

            if (upstreamRes.statusCode === 200 && req.method === 'GET') {
              try {
                fs.mkdirSync(path.dirname(localSavePath), { recursive: true });
                const fileStream = fs.createWriteStream(localSavePath);
                fileStream.on('error', () => {});
                upstreamRes.pipe(fileStream);
              } catch (_) {}
            }

            upstreamRes.on('error', () => {
              if (!res.headersSent) send404Xml(req.path, res);
              else res.end();
            });

            upstreamRes.pipe(res);
          } else {
            // Try next upstream host or fallback
            upstreamRes.resume();
            tryFetchFromHost(hostIndex + 1);
          }
        });

        proxyReq.on('error', () => {
          tryFetchFromHost(hostIndex + 1);
        });

        proxyReq.on('timeout', () => {
          proxyReq.destroy();
          tryFetchFromHost(hostIndex + 1);
        });

        req.on('close', () => {
          proxyReq.destroy();
        });

        proxyReq.end();
      };

      tryFetchFromHost(0);
      return;
    }

    next();
  });

  // 5. CDN 404 — S3-style XML error for missing assets
  app.use((req, res) => {
    send404Xml(req.path, res);
  });

  return finalizeApp(app, 'live');
};
