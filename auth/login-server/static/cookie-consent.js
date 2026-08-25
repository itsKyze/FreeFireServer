"use strict";

(function initCookieConsent() {
  const STORAGE_KEY = "site_cookie_consent";

  function getConsent() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v ? JSON.parse(v) : null;
    } catch (e) {
      return null;
    }
  }

  function saveConsent(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...data,
        updatedAt: new Date().toISOString()
      }));
    } catch (e) {}
  }

  function ensureDOM() {
    if (document.getElementById("cookie-banner")) return;

    const root = document.createElement("div");
    root.id = "euxiss-cookie-wrapper";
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
              We use cookies to provide essential authentication, optimize low-latency server routing, and protect your account.
            </p>
            <a href="/privacy" class="privacy-link">Privacy Policy</a>
          </div>

          <div class="cookie-actions">
            <button id="reject-cookies" class="cookie-btn secondary" type="button">
              Reject optional
            </button>
            <button id="manage-cookies" class="cookie-btn secondary" type="button">
              Manage preferences
            </button>
            <button id="accept-cookies" class="cookie-btn primary" type="button">
              Accept all
            </button>
          </div>
        </div>
      </div>

      <!-- Preferences Modal -->
      <div id="cookie-modal" class="cookie-modal" aria-hidden="true">
        <div class="modal-overlay" id="modal-overlay"></div>

        <div
          class="preferences-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preferences-title"
        >
          <div class="modal-header">
            <div>
              <span class="modal-eyebrow">Privacy Choices</span>
              <h2 id="preferences-title">Cookie Preferences</h2>
            </div>
            <button id="close-modal" class="close-btn" type="button" aria-label="Close">×</button>
          </div>

          <div class="modal-body">
            <p class="modal-description">
              Choose which categories of cookies you want to allow. Essential cookies are always enabled because they are required for account authentication and security.
            </p>

            <!-- Necessary -->
            <div class="cookie-category">
              <div class="category-info">
                <div class="category-title-row">
                  <h3>Necessary</h3>
                  <span class="always-on">Always on</span>
                </div>
                <p>Required for secure login tokens, matchmaking routing, and DDoS protection.</p>
              </div>
              <label class="switch disabled">
                <input type="checkbox" checked disabled>
                <span class="slider"></span>
              </label>
            </div>

            <!-- Analytics -->
            <div class="cookie-category">
              <div class="category-info">
                <h3>Analytics & Performance</h3>
                <p>Helps us analyze server ping, latency spikes, and player load balancing.</p>
              </div>
              <label class="switch">
                <input id="analytics-consent" type="checkbox">
                <span class="slider"></span>
              </label>
            </div>

            <!-- Marketing -->
            <div class="cookie-category">
              <div class="category-info">
                <h3>Marketing & Events</h3>
                <p>Used to measure community tournament announcements and platform updates.</p>
              </div>
              <label class="switch">
                <input id="marketing-consent" type="checkbox">
                <span class="slider"></span>
              </label>
            </div>
          </div>

          <div class="modal-footer">
            <button id="save-preferences" class="cookie-btn primary save-btn" type="button">
              Save Preferences
            </button>
          </div>
        </div>
      </div>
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

  function openModal() {
    const modal = document.getElementById("cookie-modal");
    const analyticsInput = document.getElementById("analytics-consent");
    const marketingInput = document.getElementById("marketing-consent");

    const c = getConsent();
    if (c) {
      if (analyticsInput) analyticsInput.checked = Boolean(c.analytics);
      if (marketingInput) marketingInput.checked = Boolean(c.marketing);
    }
    if (modal) {
      modal.classList.add("active");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
  }

  function closeModal() {
    const modal = document.getElementById("cookie-modal");
    if (modal) {
      modal.classList.remove("active");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
  }

  function acceptAll() {
    saveConsent({ necessary: true, analytics: true, marketing: true, status: "accepted" });
    hideBanner();
    closeModal();
  }

  function rejectOptional() {
    saveConsent({ necessary: true, analytics: false, marketing: false, status: "rejected" });
    hideBanner();
    closeModal();
  }

  function savePreferences() {
    const analyticsInput = document.getElementById("analytics-consent");
    const marketingInput = document.getElementById("marketing-consent");

    saveConsent({
      necessary: true,
      analytics: Boolean(analyticsInput && analyticsInput.checked),
      marketing: Boolean(marketingInput && marketingInput.checked),
      status: "custom"
    });
    hideBanner();
    closeModal();
  }

  function bindEvents() {
    const acceptBtn = document.getElementById("accept-cookies");
    const rejectBtn = document.getElementById("reject-cookies");
    const manageBtn = document.getElementById("manage-cookies");
    const saveBtn = document.getElementById("save-preferences");
    const closeBtn = document.getElementById("close-modal");
    const overlay = document.getElementById("modal-overlay");
    const privacyBtn = document.getElementById("privacy-settings");

    if (acceptBtn) acceptBtn.onclick = acceptAll;
    if (rejectBtn) rejectBtn.onclick = rejectOptional;
    if (manageBtn) manageBtn.onclick = openModal;
    if (saveBtn) saveBtn.onclick = savePreferences;
    if (closeBtn) closeBtn.onclick = closeModal;
    if (overlay) overlay.onclick = closeModal;
    if (privacyBtn) privacyBtn.onclick = openModal;

    // Listen globally for any link with privacy-choices or data-open-cookie-preferences
    document.addEventListener("click", function(e) {
      const el = e.target.closest(".privacy-choices-link, [data-open-cookie-preferences], #fPrivacyChoices");
      if (el) {
        e.preventDefault();
        openModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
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
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Expose global methods
  window.CookieConsent = {
    openPreferences: openModal,
    closePreferences: closeModal,
    acceptAll,
    rejectOptional,
    showBanner,
    resetConsent: () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
      showBanner();
    }
  };
})();
