'use strict';

const renderTerms = require('../views/legal/terms');
const renderPrivacy = require('../views/legal/privacy');
const renderCookiePolicy = require('../views/legal/cookie-policy');

module.exports = function registerLegalRoutes(app) {
  app.get('/terms', (req, res) => {
    res.status(200).type('html').send(renderTerms());
  });
  app.get('/privacy', (req, res) => {
    res.status(200).type('html').send(renderPrivacy());
  });
  // Must be registered before any catch-all /privacy/* static handling.
  app.get('/privacy/cookies', (req, res) => {
    res.status(200).type('html').send(renderCookiePolicy());
  });
};
