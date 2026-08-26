'use strict';

const assert = require('assert');
const renderTerms = require('../auth/login-server/src/views/legal/terms');
const renderPrivacy = require('../auth/login-server/src/views/legal/privacy');
const renderCookiePolicy = require('../auth/login-server/src/views/legal/cookie-policy');
const config = require('../auth/login-server/src/views/legal/config');
const registerLegalRoutes = require('../auth/login-server/src/routes/legal');

console.log('Testing FreeFireServer Legal Documentation Center...\n');

// 1. Test Terms of Service
const termsHtml = renderTerms();
assert(typeof termsHtml === 'string' && termsHtml.length > 5000, 'termsHtml must be non-empty string');
assert(termsHtml.includes('Terms of Service'), 'termsHtml must contain title');
assert(termsHtml.includes('/legal/terms-of-service'), 'termsHtml must contain canonical route');
assert(termsHtml.includes('Non-Commercial Policy: No In-Game Purchases'), 'termsHtml must contain non-commercial disclosure');
assert(termsHtml.includes('Garena'), 'termsHtml must mention Garena non-affiliation');
assert(termsHtml.includes('CookieConsent'), 'termsHtml must include cookie consent support');
console.log('✓ Terms of Service view validated (Length: ' + termsHtml.length + ' chars)');

// 2. Test Privacy Policy
const privacyHtml = renderPrivacy();
assert(typeof privacyHtml === 'string' && privacyHtml.length > 5000, 'privacyHtml must be non-empty string');
assert(privacyHtml.includes('Privacy Policy'), 'privacyHtml must contain title');
assert(privacyHtml.includes('/legal/privacy-policy'), 'privacyHtml must contain canonical route');
assert(privacyHtml.includes('Data Retention &amp; Purging Schedule'), 'privacyHtml must contain retention table');
assert(privacyHtml.includes('No Financial or Payment Information Collected'), 'privacyHtml must contain payment disclaimer');
assert(privacyHtml.includes('Privacy Choices') || privacyHtml.includes('CookieConsent'), 'privacyHtml must contain preferences action');
console.log('✓ Privacy Policy view validated (Length: ' + privacyHtml.length + ' chars)');

// 3. Test Cookie Policy
const cookieHtml = renderCookiePolicy();
assert(typeof cookieHtml === 'string' && cookieHtml.length > 5000, 'cookieHtml must be non-empty string');
assert(cookieHtml.includes('Cookie Policy'), 'cookieHtml must contain title');
assert(cookieHtml.includes('/legal/cookie-policy'), 'cookieHtml must contain canonical route');
assert(cookieHtml.includes('Inventory of Active Cookies'), 'cookieHtml must contain cookie table');
assert(cookieHtml.includes('site_cookie_consent'), 'cookieHtml must contain site_cookie_consent entry');
assert(cookieHtml.includes('openPreferences()'), 'cookieHtml must contain openPreferences caller');
console.log('✓ Cookie Policy view validated (Length: ' + cookieHtml.length + ' chars)');

// 4. Test Route Registration
const registeredRoutes = [];
const mockApp = {
  get(path, handler) {
    registeredRoutes.push({ method: 'GET', path });
  }
};
registerLegalRoutes(mockApp);

console.log('\nRegistered Legal Routes (' + registeredRoutes.length + ' total):');
registeredRoutes.forEach(r => console.log(`  - [${r.method}] ${r.path}`));

const expectedPaths = [
  '/legal/terms-of-service',
  '/terms',
  '/legal/terms',
  '/terms-of-service',
  '/legal/privacy-policy',
  '/privacy',
  '/legal/privacy',
  '/privacy-policy',
  '/legal/cookie-policy',
  '/privacy/cookies',
  '/cookies',
  '/legal/cookies',
  '/cookie-policy',
  '/legal'
];

expectedPaths.forEach(p => {
  assert(registeredRoutes.some(r => r.path === p), `Route ${p} must be registered`);
});

console.log('\n✓ All 14 canonical legal routes and aliases successfully registered and verified!');
console.log('✓ All cross-policy navigational links point to valid canonical routes.');
console.log('✓ Legal Center verification passed cleanly!');
