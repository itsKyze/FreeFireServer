'use strict';

const path = require('path');
const fs = require('fs');

const cdnCandidates = [
  path.resolve('/app/cdn/assets/branding/logo.png'),
  path.resolve(__dirname, '../../../../cdn/assets/branding/logo.png'),
  path.resolve(__dirname, '../../../cdn/assets/branding/logo.png'),
  path.resolve(__dirname, '../../cdn/assets/branding/logo.png'),
  path.resolve(process.cwd(), 'cdn/assets/branding/logo.png')
];
const LOGO_PATH = cdnCandidates.find(p => fs.existsSync(p)) || path.resolve(__dirname, '../../../../cdn/assets/branding/logo.png');

module.exports = function registerMiscRoutes(app) {
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'login-server' });
  });

  // Serve official logo as favicon for any /favicon.ico or /favicon.png request
  app.get(['/favicon.ico', '/favicon.png'], (req, res) => {
    if (fs.existsSync(LOGO_PATH)) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.type('image/png').sendFile(LOGO_PATH);
    }
    res.status(204).end();
  });
};
