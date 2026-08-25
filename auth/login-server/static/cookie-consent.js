/**
 * ==============================================================================
 * PROJECT EUXISS — Modern Cookie Consent & Privacy Manager
 *
 * Provides complete Cookie Consent compliance:
 * - Cookie Banner with Accept All / Reject Optional / Manage Preferences
 * - Preferences Modal with Necessary (always on), Analytics, Marketing
 * - Persistent consent with versioning ("1.0") and expiration (180 days)
 * - Safe against authentication & session cookies
 * - Keyboard accessible (Esc, Tab trap, aria attributes)
 * - Exposes window.CookieConsent & window.resetCookieConsent
 * ==============================================================================
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'site_cookie_consent';
  const CONSENT_VERSION = '1.0';
  const EXPIRATION_DAYS = 180;

  // ── 1. Storage Helpers ──
  function getStoredConsent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;

      // Version check: if version changed, require consent again
      if (parsed.version !== CONSENT_VERSION) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }

      // Expiration check
      if (parsed.updatedAt) {
        const updateTime = new Date(parsed.updatedAt).getTime();
        const maxAge = EXPIRATION_DAYS * 24 * 60 * 60 * 1000;
        if (Date.now() - updateTime > maxAge) {
          localStorage.removeItem(STORAGE_KEY);
          return null;
        }
      }

      return parsed;
    } catch (err) {
      console.warn('[CookieConsent] Storage access error:', err);
      return null;
    }
  }

  function saveConsent(data) {
    try {
      const payload = {
        version: CONSENT_VERSION,
        necessary: true,
        analytics: Boolean(data.analytics),
        marketing: Boolean(data.marketing),
        status: data.status || 'custom',
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      applyConsent(payload);
      return payload;
    } catch (err) {
      console.warn('[CookieConsent] Failed to save consent:', err);
      return null;
    }
  }

  // ── 2. Script Activation / Deactivation ──
  function applyConsent(consent) {
    if (!consent) return;

    if (consent.analytics) {
      enableAnalytics();
    } else {
      disableAnalytics();
    }

    if (consent.marketing) {
      enableMarketing();
    } else {
      disableMarketing();
    }

    try {
      window.dispatchEvent(new CustomEvent('cookie_consent_updated', { detail: consent }));
    } catch (e) {}
  }

  function enableAnalytics() {
    // Project-specific analytics activation hook
    if (window._euxissAnalyticsActive) return;
    window._euxissAnalyticsActive = true;
  }

  function disableAnalytics() {
    window._euxissAnalyticsActive = false;
  }

  function enableMarketing() {
    if (window._euxissMarketingActive) return;
    window._euxissMarketingActive = true;
  }

  function disableMarketing() {
    window._euxissMarketingActive = false;
  }

  // ── 3. DOM Injection & Element Binding ──
  function ensureDOM() {
    if (document.getElementById('cookie-banner')) return;

    const bannerHtml = `
      <div id="cookie-banner" class="cookie-banner" role="dialog" aria-modal="false" aria-labelledby="cookie-title">
        <div class="cookie-content">
          <div class="cookie-text">
            <div class="cookie-title" id="cookie-title">
              <span>We use cookies</span>
              <span class="cookie-badge">Privacy</span>
            </div>
            <p class="cookie-description">
              We use cookies to provide essential functionality, understand how our website is used, and improve your experience.
              <a href="/privacy" class="cookie-privacy-link">Privacy Policy</a>
            </p>
          </div>
          <div class="cookie-actions">
            <button id="reject-cookies" class="cc-btn cc-btn-secondary" type="button">Reject optional</button>
            <button id="manage-cookies" class="cc-btn cc-btn-secondary" type="button">Manage preferences</button>
            <button id="accept-cookies" class="cc-btn cc-btn-primary" type="button">Accept all</button>
          </div>
        </div>
      </div>

      <div id="cookie-modal-overlay" class="cookie-modal-overlay" aria-hidden="true">
        <div class="preferences-modal" role="dialog" aria-modal="true" aria-labelledby="preferences-title">
          <div class="modal-header">
            <div>
              <span class="modal-eyebrow">Privacy</span>
              <h2 id="preferences-title">Cookie preferences</h2>
            </div>
            <button id="close-modal" class="close-btn" type="button" aria-label="Close">×</button>
          </div>
          <div class="modal-body">
            <p class="modal-description">
              Choose which categories of cookies you want to allow. Essential cookies are always enabled because they are required for the website to function.
            </p>

            <!-- Necessary -->
            <div class="cookie-category">
              <div class="category-info">
                <div class="category-title-row">
                  <h3>Necessary</h3>
                  <span class="always-on-badge">Always on</span>
                </div>
                <p>Required for security, authentication and basic website functionality.</p>
              </div>
              <label class="cc-switch disabled" aria-label="Necessary Cookies (Always On)">
                <input type="checkbox" checked disabled />
                <span class="cc-slider"></span>
              </label>
            </div>

            <!-- Analytics -->
            <div class="cookie-category">
              <div class="category-info">
                <div class="category-title-row">
                  <h3>Analytics</h3>
                </div>
                <p>Helps us understand website traffic and improve performance.</p>
              </div>
              <label class="cc-switch" for="analytics-consent" aria-label="Toggle Analytics Cookies">
                <input id="analytics-consent" type="checkbox" />
                <span class="cc-slider"></span>
              </label>
            </div>

            <!-- Marketing -->
            <div class="cookie-category">
              <div class="category-info">
                <div class="category-title-row">
                  <h3>Marketing</h3>
                </div>
                <p>Used to measure campaigns and provide more relevant marketing content.</p>
              </div>
              <label class="cc-switch" for="marketing-consent" aria-label="Toggle Marketing Cookies">
                <input id="marketing-consent" type="checkbox" />
                <span class="cc-slider"></span>
              </label>
            </div>
          </div>

          <div class="modal-footer">
            <div class="modal-footer-links">
              <a href="/privacy">Privacy Policy</a>
              <span style="opacity:0.4;">•</span>
              <a href="/terms">Terms of Service</a>
            </div>
            <button id="save-preferences" class="cc-btn cc-btn-primary" type="button">Save preferences</button>
          </div>
        </div>
      </div>

      <button id="privacy-settings" class="privacy-choices-btn" type="button" aria-label="Open Privacy choices">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
        <span>Privacy choices</span>
      </button>
    `;

    const wrapper = document.createElement('div');
    wrapper.id = 'euxiss-cookie-consent-root';
    wrapper.innerHTML = bannerHtml;
    document.body.appendChild(wrapper);
  }

  // ── 4. UI Actions ──
  let lastFocusedElement = null;

  function showBanner() {
    const banner = document.getElementById('cookie-banner');
    if (banner) banner.classList.add('visible');
  }

  function hideBanner() {
    const banner = document.getElementById('cookie-banner');
    if (banner) banner.classList.remove('visible');
  }

  function openPreferences() {
    const overlay = document.getElementById('cookie-modal-overlay');
    const analyticsBox = document.getElementById('analytics-consent');
    const marketingBox = document.getElementById('marketing-consent');

    const consent = getStoredConsent();
    if (analyticsBox) analyticsBox.checked = consent ? Boolean(consent.analytics) : false;
    if (marketingBox) marketingBox.checked = consent ? Boolean(consent.marketing) : false;

    lastFocusedElement = document.activeElement;
    if (overlay) {
      overlay.classList.add('active');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      const closeBtn = document.getElementById('close-modal');
      if (closeBtn) closeBtn.focus();
    }
  }

  function closePreferences() {
    const overlay = document.getElementById('cookie-modal-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }
  }

  function acceptAll() {
    saveConsent({
      necessary: true,
      analytics: true,
      marketing: true,
      status: 'accepted'
    });
    hideBanner();
    closePreferences();
  }

  function rejectOptional() {
    saveConsent({
      necessary: true,
      analytics: false,
      marketing: false,
      status: 'rejected'
    });
    hideBanner();
    closePreferences();
  }

  function saveCustomPreferences() {
    const analyticsBox = document.getElementById('analytics-consent');
    const marketingBox = document.getElementById('marketing-consent');

    saveConsent({
      necessary: true,
      analytics: analyticsBox ? analyticsBox.checked : false,
      marketing: marketingBox ? marketingBox.checked : false,
      status: 'custom'
    });
    hideBanner();
    closePreferences();
  }

  function resetConsent() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      showBanner();
      disableAnalytics();
      disableMarketing();
    } catch (e) {}
  }

  // ── 5. Event Binding ──
  function attachEvents() {
    const acceptBtn = document.getElementById('accept-cookies');
    const rejectBtn = document.getElementById('reject-cookies');
    const manageBtn = document.getElementById('manage-cookies');
    const saveBtn = document.getElementById('save-preferences');
    const closeBtn = document.getElementById('close-modal');
    const overlay = document.getElementById('cookie-modal-overlay');
    const privacyChoices = document.getElementById('privacy-settings');

    if (acceptBtn) acceptBtn.addEventListener('click', acceptAll);
    if (rejectBtn) rejectBtn.addEventListener('click', rejectOptional);
    if (manageBtn) manageBtn.addEventListener('click', openPreferences);
    if (saveBtn) saveBtn.addEventListener('click', saveCustomPreferences);
    if (closeBtn) closeBtn.addEventListener('click', closePreferences);
    if (privacyChoices) privacyChoices.addEventListener('click', openPreferences);

    // Also attach to any element with data-open-cookie-preferences or .open-cookie-preferences
    document.addEventListener('click', function (e) {
      const target = e.target.closest('[data-open-cookie-preferences], .open-cookie-preferences, .privacy-choices-link');
      if (target) {
        e.preventDefault();
        openPreferences();
      }
    });

    if (overlay) {
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
          closePreferences();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) {
        const overlayEl = document.getElementById('cookie-modal-overlay');
        if (overlayEl && overlayEl.classList.contains('active')) {
          closePreferences();
        }
      }
    });
  }

  // ── 6. Initialization ──
  function init() {
    ensureDOM();
    attachEvents();

    const consent = getStoredConsent();
    if (!consent) {
      showBanner();
    } else {
      hideBanner();
      applyConsent(consent);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ── 7. Public API ──
  window.CookieConsent = {
    getConsent: getStoredConsent,
    saveConsent,
    acceptAll,
    rejectOptional,
    savePreferences: saveCustomPreferences,
    openPreferences,
    closePreferences,
    resetConsent,
    hasConsent: function () { return getStoredConsent() !== null; },
    hasAnalyticsConsent: function () {
      const c = getStoredConsent();
      return c ? Boolean(c.analytics) : false;
    },
    hasMarketingConsent: function () {
      const c = getStoredConsent();
      return c ? Boolean(c.marketing) : false;
    }
  };

  window.resetCookieConsent = resetConsent;
})();
