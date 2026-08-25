"use strict";

/**
 * ==============================================================================
 * PROJECT EUXISS — Official Cookie Consent Manager
 *
 * Automatically injects the clean Cookie Banner & Modal into all pages
 * - Stores consent in LocalStorage (site_cookie_consent)
 * - Necessary (Always On), Analytics, Marketing
 * - "accepted", "rejected", "custom"
 * ==============================================================================
 */

(function initConsentModule() {
  const STORAGE_KEY = "site_cookie_consent";

  function getConsent() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      if (!value) return null;
      return JSON.parse(value);
    } catch (error) {
      console.error("[Consent] Could not read cookie consent:", error);
      return null;
    }
  }

  function saveConsent(data) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...data,
          updatedAt: new Date().toISOString()
        })
      );
    } catch (e) {}
  }

  function ensureDOM() {
    if (document.getElementById("cookie-banner")) return;

    const root = document.createElement("div");
    root.id = "euxiss-cookie-root";
    root.innerHTML = `
      <!-- Cookie Banner -->
      <div
        id="cookie-banner"
        class="cookie-banner"
        role="dialog"
        aria-modal="false"
        aria-labelledby="cookie-title"
      >
        <div class="cookie-content">
          <div class="cookie-text">
            <h2 id="cookie-title">We use cookies</h2>
            <p>
              We use cookies to provide essential functionality, understand
              how our website is used, and improve your experience.
            </p>
            <a href="/privacy" class="privacy-link">
              Privacy Policy
            </a>
          </div>

          <div class="cookie-actions">
            <button
              id="reject-cookies"
              class="cookie-btn secondary"
              type="button"
            >
              Reject optional
            </button>

            <button
              id="manage-cookies"
              class="cookie-btn secondary"
              type="button"
            >
              Manage preferences
            </button>

            <button
              id="accept-cookies"
              class="cookie-btn primary"
              type="button"
            >
              Accept all
            </button>
          </div>
        </div>
      </div>

      <!-- Preferences Modal -->
      <div
        id="cookie-modal"
        class="cookie-modal"
        aria-hidden="true"
      >
        <div
          class="modal-overlay"
          id="modal-overlay"
        ></div>

        <div
          class="preferences-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preferences-title"
        >
          <div class="modal-header">
            <div>
              <span class="modal-eyebrow">
                Privacy
              </span>
              <h2 id="preferences-title">
                Cookie preferences
              </h2>
            </div>

            <button
              id="close-modal"
              class="close-btn"
              type="button"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <div class="modal-body">
            <p class="modal-description">
              Choose which categories of cookies you want to allow.
              Essential cookies are always enabled because they are
              required for the website to function.
            </p>

            <!-- Necessary -->
            <div class="cookie-category">
              <div class="category-info">
                <div class="category-title-row">
                  <h3>Necessary</h3>
                  <span class="always-on">
                    Always on
                  </span>
                </div>
                <p>
                  Required for security, authentication and basic
                  website functionality.
                </p>
              </div>

              <label class="switch disabled">
                <input
                  type="checkbox"
                  checked
                  disabled
                >
                <span class="slider"></span>
              </label>
            </div>

            <!-- Analytics -->
            <div class="cookie-category">
              <div class="category-info">
                <h3>Analytics</h3>
                <p>
                  Helps us understand website traffic and improve
                  performance.
                </p>
              </div>

              <label class="switch">
                <input
                  id="analytics-consent"
                  type="checkbox"
                >
                <span class="slider"></span>
              </label>
            </div>

            <!-- Marketing -->
            <div class="cookie-category">
              <div class="category-info">
                <h3>Marketing</h3>
                <p>
                  Used to measure campaigns and provide more relevant
                  marketing content.
                </p>
              </div>

              <label class="switch">
                <input
                  id="marketing-consent"
                  type="checkbox"
                >
                <span class="slider"></span>
              </label>
            </div>
          </div>

          <div class="modal-footer">
            <button
              id="save-preferences"
              class="cookie-btn primary save-btn"
              type="button"
            >
              Save preferences
            </button>
          </div>
        </div>
      </div>

      <!-- Privacy Settings Trigger Button -->
      <button
        id="privacy-settings"
        class="privacy-settings"
        type="button"
      >
        Privacy choices
      </button>
    `;

    document.body.appendChild(root);
  }

  function showBanner() {
    const banner = document.getElementById("cookie-banner");
    if (banner) banner.classList.add("visible");
  }

  function hideBanner() {
    const banner = document.getElementById("cookie-banner");
    if (banner) banner.classList.remove("visible");
  }

  function openPreferences() {
    const modal = document.getElementById("cookie-modal");
    const analyticsCheckbox = document.getElementById("analytics-consent");
    const marketingCheckbox = document.getElementById("marketing-consent");

    const consent = getConsent();
    if (consent) {
      if (analyticsCheckbox) analyticsCheckbox.checked = consent.analytics === true;
      if (marketingCheckbox) marketingCheckbox.checked = consent.marketing === true;
    } else {
      if (analyticsCheckbox) analyticsCheckbox.checked = false;
      if (marketingCheckbox) marketingCheckbox.checked = false;
    }

    if (modal) {
      modal.classList.add("active");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
  }

  function closePreferences() {
    const modal = document.getElementById("cookie-modal");
    if (modal) {
      modal.classList.remove("active");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
  }

  function acceptAll() {
    saveConsent({
      necessary: true,
      analytics: true,
      marketing: true,
      status: "accepted"
    });
    hideBanner();
    closePreferences();
    applyConsent();
  }

  function rejectOptional() {
    saveConsent({
      necessary: true,
      analytics: false,
      marketing: false,
      status: "rejected"
    });
    hideBanner();
    closePreferences();
    applyConsent();
  }

  function saveCustomPreferences() {
    const analyticsCheckbox = document.getElementById("analytics-consent");
    const marketingCheckbox = document.getElementById("marketing-consent");

    const analytics = analyticsCheckbox ? analyticsCheckbox.checked : false;
    const marketing = marketingCheckbox ? marketingCheckbox.checked : false;

    saveConsent({
      necessary: true,
      analytics,
      marketing,
      status: "custom"
    });

    hideBanner();
    closePreferences();
    applyConsent();
  }

  function applyConsent() {
    const consent = getConsent();
    if (!consent) return;

    if (consent.analytics === true) {
      window._euxissAnalyticsActive = true;
    } else {
      window._euxissAnalyticsActive = false;
    }

    if (consent.marketing === true) {
      window._euxissMarketingActive = true;
    } else {
      window._euxissMarketingActive = false;
    }
  }

  function bindEvents() {
    const acceptButton = document.getElementById("accept-cookies");
    const rejectButton = document.getElementById("reject-cookies");
    const manageButton = document.getElementById("manage-cookies");
    const saveButton = document.getElementById("save-preferences");
    const closeButton = document.getElementById("close-modal");
    const overlay = document.getElementById("modal-overlay");
    const privacyButton = document.getElementById("privacy-settings");

    if (acceptButton) acceptButton.addEventListener("click", acceptAll);
    if (rejectButton) rejectButton.addEventListener("click", rejectOptional);
    if (manageButton) manageButton.addEventListener("click", openPreferences);
    if (saveButton) saveButton.addEventListener("click", saveCustomPreferences);
    if (closeButton) closeButton.addEventListener("click", closePreferences);
    if (overlay) overlay.addEventListener("click", closePreferences);
    if (privacyButton) privacyButton.addEventListener("click", openPreferences);

    // Any other button/link with privacy-choices or data-open-cookie-preferences
    document.addEventListener("click", function (e) {
      const el = e.target.closest(".privacy-choices-link, [data-open-cookie-preferences]");
      if (el) {
        e.preventDefault();
        openPreferences();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        const modal = document.getElementById("cookie-modal");
        if (modal && modal.classList.contains("active")) {
          closePreferences();
        }
      }
    });
  }

  function init() {
    ensureDOM();
    bindEvents();

    const consent = getConsent();
    if (!consent) {
      showBanner();
    } else {
      hideBanner();
      applyConsent();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Expose global helpers
  window.CookieConsent = {
    getConsent,
    openPreferences,
    closePreferences,
    acceptAll,
    rejectOptional,
    resetConsent: function () {
      try {
        localStorage.removeItem(STORAGE_KEY);
        showBanner();
      } catch (e) {}
    }
  };
})();
