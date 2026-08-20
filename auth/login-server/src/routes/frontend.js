'use strict';

const path = require('path');
const express = require('express');
const crypto = require('crypto');
const { config, signState } = require('@auth/shared');

const FRONTEND_DIR = path.resolve(__dirname, '..', '..', '..', 'frontend');
const EUISS_DIR = path.join(FRONTEND_DIR, 'euxiss');
const ADMIN_DIR = path.join(FRONTEND_DIR, 'admin');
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

function getCleanHost(req) {
  const raw = req.headers['x-forwarded-host'] || req.hostname || req.get('host') || '';
  return raw.split(',')[0].trim().split(':')[0].toLowerCase();
}

module.exports = function registerFrontendRoutes(app) {
  const { extractVerifySessionId, getVerificationSession, markSessionClaimed } = require('../verification-store');
  const { issueKey } = require('../key-flow');

  const handleKeysComplete = async (req, res) => {
    const sessionId = extractVerifySessionId(req);
    const session = getVerificationSession(sessionId);

    if (session && keys) {
      if (!session.issuedKey) {
        const key = await issueKey(keys, { dcId: session.dcId, log: req.log });
        markSessionClaimed(sessionId, key);
      }
      return res.redirect(`/keys?key=${encodeURIComponent(session.issuedKey)}`);
    }

    return res.redirect('/keys');
  };

  // 1) Host-based Domain Router
  app.use((req, res, next) => {
    const host = getCleanHost(req);

    // ==========================================
    // [1] download.11-eleven.xyz
    // ==========================================
    if (host === 'download.11-eleven.xyz' || host.startsWith('download.')) {
      if (req.path === '/' || req.path === '/index.html' || req.path === '/download' || req.path === '/download.html') {
        return res.sendFile(path.join(EUISS_DIR, 'download.html'));
      }
      if (req.path === '/euxiss' || req.path === '/euxiss/index.html') {
        return res.sendFile(path.join(EUISS_DIR, 'index.html'));
      }
      return express.static(EUISS_DIR)(req, res, next);
    }

    // ==========================================
    // [2] euxiss.11-eleven.xyz
    // ==========================================
    if (host === 'euxiss.11-eleven.xyz' || host.startsWith('euxiss.')) {
      if (req.path === '/' || req.path === '/index.html' || req.path === '/euxiss') {
        return res.sendFile(path.join(EUISS_DIR, 'index.html'));
      }
      if (req.path === '/download' || req.path === '/download.html') {
        return res.sendFile(path.join(EUISS_DIR, 'download.html'));
      }
      // Keys / Login / Register are proxied from auth domain
      if (req.path === '/keys/verify' || req.path === '/keys/complete') {
        return handleKeysComplete(req, res);
      }
      if (req.path === '/keys' || req.path === '/keys/' || req.path === '/keys/index.html') {
        return res.sendFile(path.join(KEYS_DIR, 'index.html'));
      }
      if (req.path === '/login' || req.path === '/login/' || req.path === '/login/index.html') {
        return res.sendFile(path.join(LOGIN_DIR, 'index.html'));
      }
      if (req.path === '/register' || req.path === '/register/' || req.path === '/register/index.html') {
        return res.sendFile(path.join(REGISTER_DIR, 'index.html'));
      }
      // Serve static assets from euxiss dir for sub-paths
      if (req.path.startsWith('/euxiss/')) {
        return express.static(EUISS_DIR)(req, res, next);
      }
      return express.static(EUISS_DIR)(req, res, next);
    }

    // ==========================================
    // [3] auth.11-eleven.xyz
    // ==========================================
    if (host === 'auth.11-eleven.xyz' || host.startsWith('auth.') || host.startsWith('login.')) {
      if (req.path === '/' || req.path === '/login' || req.path === '/index.html') {
        return res.sendFile(path.join(LOGIN_DIR, 'index.html'));
      }
      if (req.path === '/register' || req.path === '/register/') {
        return res.sendFile(path.join(REGISTER_DIR, 'index.html'));
      }
      if (req.path === '/keys/verify' || req.path === '/keys/complete') {
        return handleKeysComplete(req, res);
      }
      if (req.path === '/keys' || req.path === '/keys/') {
        return res.sendFile(path.join(KEYS_DIR, 'index.html'));
      }
      if (req.path === '/download' || req.path === '/download.html') {
        return res.sendFile(path.join(EUISS_DIR, 'download.html'));
      }
      if (req.path === '/euxiss' || req.path === '/euxiss/') {
        return res.sendFile(path.join(EUISS_DIR, 'index.html'));
      }
    }

    next();
  });

  // 2) Static Assets & Explicit Routes (for direct paths or localhost testing)
  app.use('/euxiss', express.static(EUISS_DIR, { index: 'index.html' }));
  app.use('/keys', express.static(KEYS_DIR, { index: 'index.html' }));
  app.use('/login', express.static(LOGIN_DIR, { index: 'index.html' }));
  app.use('/register', express.static(REGISTER_DIR, { index: 'index.html' }));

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
  app.get('/keys/verify', handleKeysComplete);
  app.get('/keys/complete', handleKeysComplete);
  app.get('/login', (req, res) => {
    res.sendFile(path.join(LOGIN_DIR, 'index.html'));
  });
  app.get('/register', (req, res) => {
    res.sendFile(path.join(REGISTER_DIR, 'index.html'));
  });
  app.get('/admin', (req, res) => {
    res.sendFile(path.join(ADMIN_DIR, 'index.html'));
  });

  // Discord OAuth initiation shortcut
  app.get('/auth/discord', (req, res) => {
    const authorizeUrl = buildDiscordAuthorizeUrl();
    res.redirect(authorizeUrl);
  });

  // /keys page: Discord OAuth callback for keys
  app.get('/auth/discord/keys', (req, res) => {
    const authorizeUrl = buildDiscordAuthorizeUrl(null, 'keys');
    res.redirect(authorizeUrl);
  });

  // Root landing page -> EUXISS Portal
  app.get('/', (req, res) => {
    res.sendFile(path.join(EUISS_DIR, 'index.html'));
  });
};
