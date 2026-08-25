"use strict";

(function initCookieUI() {
  const STORAGE_KEY = "site_cookie_consent";

  const banner = document.getElementById("cookie-banner");
  const modal = document.getElementById("cookie-modal");
  const overlay = document.getElementById("modal-overlay");
  const acceptBtn = document.getElementById("accept-cookies");
  const rejectBtn = document.getElementById("reject-cookies");
  const manageBtn = document.getElementById("manage-cookies");
  const saveBtn = document.getElementById("save-preferences");
  const closeBtn = document.getElementById("close-modal");
  const privacyBtn = document.getElementById("privacy-settings");
  const analyticsInput = document.getElementById("analytics-consent");
  const marketingInput = document.getElementById("marketing-consent");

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
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...data,
          updatedAt: new Date().toISOString(),
        }),
      );
    } catch (e) {}
  }

  function showBanner() {
    if (banner) banner.classList.add("visible");
  }

  function hideBanner() {
    if (banner) banner.classList.remove("visible");
  }

  function openModal() {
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
      status: "accepted",
    });
    hideBanner();
    closeModal();
  }

  function rejectOptional() {
    saveConsent({
      necessary: true,
      analytics: false,
      marketing: false,
      status: "rejected",
    });
    hideBanner();
    closeModal();
  }

  function savePreferences() {
    saveConsent({
      necessary: true,
      analytics: Boolean(analyticsInput && analyticsInput.checked),
      marketing: Boolean(marketingInput && marketingInput.checked),
      status: "custom",
    });
    hideBanner();
    closeModal();
  }

  if (acceptBtn) acceptBtn.addEventListener("click", acceptAll);
  if (rejectBtn) rejectBtn.addEventListener("click", rejectOptional);
  if (manageBtn) manageBtn.addEventListener("click", openModal);
  if (saveBtn) saveBtn.addEventListener("click", savePreferences);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (overlay) overlay.addEventListener("click", closeModal);
  if (privacyBtn) privacyBtn.addEventListener("click", openModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // Expose global methods for testing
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
    },
  };

  // Show banner by default on load
  const c = getConsent();
  if (!c) {
    showBanner();
  }
})();
