'use strict';

const path = require('path');
const express = require('express');
const crypto = require('crypto');
const { config, signState } = require('@auth/shared');

const FRONTEND_DIR = path.resolve(__dirname, '..', '..', '..', 'frontend');
const EUISS_DIR = path.join(FRONTEND_DIR, 'euxiss');
const KEYS_DIR = path.join(FRONTEND_DIR, 'keys');
const LOGIN_DIR = path.join(FRONTEND_DIR, 'login');
const REGISTER_DIR = path.join(FRONTEND_DIR, 'register');

function buildDiscordAuthorizeUrl(pairId, purpose) {
  const state = signState(
    {
      redirect_uri: 'fbconnect://success',
      pair_id: pairId || crypto.randomUUID(),
      ...(purpose ? { purpose } : {}),
    },
    { secret: config.OAUTH_STATE_SECRET }
  );
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: config.DISCORD_CLIENT_ID,
    scope: 'identify email',
    redirect_uri: config.DISCORD_REDIRECT_URI,
    state,
    prompt: 'none',
  });
  return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
}

module.exports = function registerFrontendRoutes(app) {
  // Domain / Subdomain based routing middleware
  app.use((req, res, next) => {
    const rawHost = (req.headers['x-forwarded-host'] || req.hostname || req.get('host') || '').toLowerCase();
    const host = rawHost.split(':')[0];

    // download.11-eleven.xyz domain -> Serves download.html as root / default
    if (host === 'download.11-eleven.xyz' || host.startsWith('download.')) {
      if (req.path === '/' || req.path === '/index.html' || req.path === '/download' || req.path === '/download.html') {
        return res.sendFile(path.join(EUISS_DIR, 'download.html'));
      }
    }

    // euxiss.11-eleven.xyz domain -> Serves euxiss/index.html as root
    if (host === 'euxiss.11-eleven.xyz' || host.startsWith('euxiss.')) {
      if (req.path === '/' || req.path === '/index.html') {
        return res.sendFile(path.join(EUISS_DIR, 'index.html'));
      }
      if (req.path === '/download' || req.path === '/download.html') {
        return res.sendFile(path.join(EUISS_DIR, 'download.html'));
      }
    }

    next();
  });

  // Dedicated routes for direct access & fallback
  app.get('/download', (req, res) => {
    res.sendFile(path.join(EUISS_DIR, 'download.html'));
  });
  app.get('/download.html', (req, res) => {
    res.sendFile(path.join(EUISS_DIR, 'download.html'));
  });
  app.get('/euxiss', (req, res) => {
    res.sendFile(path.join(EUISS_DIR, 'index.html'));
  });
  app.get('/euxiss/download', (req, res) => {
    res.sendFile(path.join(EUISS_DIR, 'download.html'));
  });
  app.get('/euxiss/download.html', (req, res) => {
    res.sendFile(path.join(EUISS_DIR, 'download.html'));
  });
  app.get('/keys', (req, res) => {
    res.sendFile(path.join(KEYS_DIR, 'index.html'));
  });
  app.get('/login', (req, res) => {
    res.sendFile(path.join(LOGIN_DIR, 'index.html'));
  });
  app.get('/register', (req, res) => {
    res.sendFile(path.join(REGISTER_DIR, 'index.html'));
  });

  // Static assets under each frontend section
  app.use('/euxiss', express.static(EUISS_DIR, { index: 'index.html' }));
  app.use('/keys', express.static(KEYS_DIR, { index: 'index.html' }));
  app.use('/login', express.static(LOGIN_DIR, { index: 'index.html' }));
  app.use('/register', express.static(REGISTER_DIR, { index: 'index.html' }));

  // Static fallback for subdomains
  app.use(express.static(EUISS_DIR));

  // Discord OAuth initiation shortcut
  app.get('/auth/discord', (req, res) => {
    const authorizeUrl = buildDiscordAuthorizeUrl();
    res.redirect(authorizeUrl);
  });

  // /keys page: Discord OAuth that mints an access key on callback. The state
  // carries purpose='keys' so the callback mints a key instead of a pairing.
  app.get('/auth/discord/keys', (req, res) => {
    const authorizeUrl = buildDiscordAuthorizeUrl(null, 'keys');
    res.redirect(authorizeUrl);
  });

  // Root landing page -> Login Frontend
  app.get('/', (req, res) => {
    res.sendFile(path.join(LOGIN_DIR, 'index.html'));
  });
};
