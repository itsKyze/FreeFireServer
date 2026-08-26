'use strict';

const renderTerms = require('../views/legal/terms');
const renderPrivacy = require('../views/legal/privacy');
const renderCookiePolicy = require('../views/legal/cookie-policy');

/**
 * Register Legal Center Routes & Backward-Compatible Aliases
 * ==============================================================================
 * Canonical Routes:
 * - /legal/terms-of-service
 * - /legal/privacy-policy
 * - /legal/cookie-policy
 *
 * Aliases supported for smooth backward-compatibility:
 * - Terms: /terms, /legal/terms, /terms-of-service
 * - Privacy: /privacy, /legal/privacy, /privacy-policy
 * - Cookies: /privacy/cookies, /cookies, /legal/cookies, /cookie-policy
 */
module.exports = function registerLegalRoutes(app) {
  // --- Terms of Service ---
  const termsRoutes = ['/legal/terms-of-service', '/terms', '/legal/terms', '/terms-of-service'];
  termsRoutes.forEach((route) => {
    app.get(route, (req, res) => {
      res.status(200).type('html').send(renderTerms());
    });
  });

  // --- Privacy Policy ---
  const privacyRoutes = ['/legal/privacy-policy', '/privacy', '/legal/privacy', '/privacy-policy'];
  privacyRoutes.forEach((route) => {
    app.get(route, (req, res) => {
      res.status(200).type('html').send(renderPrivacy());
    });
  });

  // --- Cookie Policy ---
  const cookieRoutes = ['/legal/cookie-policy', '/privacy/cookies', '/cookies', '/legal/cookies', '/cookie-policy'];
  cookieRoutes.forEach((route) => {
    app.get(route, (req, res) => {
      res.status(200).type('html').send(renderCookiePolicy());
    });
  });

  // --- General /legal redirect to terms ---
  app.get('/legal', (req, res) => {
    res.redirect(301, '/legal/terms-of-service');
  });
};
