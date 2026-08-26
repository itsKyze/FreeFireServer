'use strict';

/**
 * Centralized Legal Configuration for FreeFireServer / EUXISS
 * ==============================================================================
 * Central source of truth for all legal metadata, URLs, contacts, and route paths.
 * Review and update values here as legal entities or dates evolve.
 */

module.exports = {
  appName: 'FreeFireServer',
  brandName: 'EUXISS FreeFireServer',
  portalName: 'EUXISS SERVER',
  legalEntity: 'Project EUXISS / FreeFireServer Community',
  
  // Dates
  effectiveDate: 'August 26, 2026',
  lastUpdated: 'August 26, 2026',
  termsVersion: '2.4',
  privacyVersion: '2.4',
  cookiePolicyVersion: '2.4',

  // Contact Information (Configurable placeholders / real channels)
  supportEmail: 'support@11-eleven.xyz',
  legalEmail: 'legal@11-eleven.xyz',
  privacyEmail: 'privacy@11-eleven.xyz',
  discordUrl: 'https://discord.gg/sxV9EzhMse',
  twitterUrl: 'https://x.com/lonowin',
  
  // Domains & URLs
  homeUrl: 'https://euxiss.11-eleven.xyz',
  downloadUrl: 'https://download.11-eleven.xyz',
  keysUrl: 'https://auth.11-eleven.xyz/keys',
  loginUrl: 'https://auth.11-eleven.xyz/login',
  registerUrl: 'https://auth.11-eleven.xyz/register',
  logoUrl: 'https://cdn.11-eleven.xyz/assets/branding/logo.png',

  // Canonical Legal Routes
  routes: {
    terms: '/legal/terms-of-service',
    privacy: '/legal/privacy-policy',
    cookies: '/legal/cookie-policy',
  },

  // Jurisdiction & Governance notice
  governingJurisdiction: 'Independent Open-Source Protocol Community Standards / Neutral Global Jurisdiction',
};
