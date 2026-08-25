"use strict";

/*
 * Cookie Consent Manager
 *
 * Stores consent locally:
 *
 * Necessary
 * Analytics
 * Marketing
 *
 * Values:
 *
 * "accepted"
 * "rejected"
 * "custom"
 */

const STORAGE_KEY = "site_cookie_consent";

const banner = document.getElementById("cookie-banner");
const modal = document.getElementById("cookie-modal");

const acceptButton =
  document.getElementById("accept-cookies");

const rejectButton =
  document.getElementById("reject-cookies");

const manageButton =
  document.getElementById("manage-cookies");

const saveButton =
  document.getElementById("save-preferences");

const closeButton =
  document.getElementById("close-modal");

const overlay =
  document.getElementById("modal-overlay");

const privacyButton =
  document.getElementById("privacy-settings");

const analyticsCheckbox =
  document.getElementById("analytics-consent");

const marketingCheckbox =
  document.getElementById("marketing-consent");


/* ---------------------------------------
   Storage
--------------------------------------- */

function getConsent() {
  try {
    const value =
      localStorage.getItem(STORAGE_KEY);

    if (!value) {
      return null;
    }

    return JSON.parse(value);

  } catch (error) {
    console.error(
      "Could not read cookie consent:",
      error
    );

    return null;
  }
}


function saveConsent(data) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...data,

      updatedAt:
        new Date().toISOString()
    })
  );
}


/* ---------------------------------------
   Banner
--------------------------------------- */

function showBanner() {
  banner.style.display = "block";
}


function hideBanner() {
  banner.style.display = "none";
}


/* ---------------------------------------
   Modal
--------------------------------------- */

function openPreferences() {

  const consent = getConsent();

  if (consent) {

    analyticsCheckbox.checked =
      consent.analytics === true;

    marketingCheckbox.checked =
      consent.marketing === true;

  } else {

    analyticsCheckbox.checked = false;

    marketingCheckbox.checked = false;
  }

  modal.classList.add("active");

  modal.setAttribute(
    "aria-hidden",
    "false"
  );

  document.body.style.overflow = "hidden";
}


function closePreferences() {

  modal.classList.remove("active");

  modal.setAttribute(
    "aria-hidden",
    "true"
  );

  document.body.style.overflow = "";
}


/* ---------------------------------------
   Accept All
--------------------------------------- */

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


/* ---------------------------------------
   Reject Optional
--------------------------------------- */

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


/* ---------------------------------------
   Save Custom Preferences
--------------------------------------- */

function savePreferences() {

  const analytics =
    analyticsCheckbox.checked;

  const marketing =
    marketingCheckbox.checked;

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


/* ---------------------------------------
   Apply Consent
--------------------------------------- */

function applyConsent() {

  const consent = getConsent();

  if (!consent) {
    return;
  }


  /*
   * Analytics
   *
   * Only load analytics if the user
   * explicitly enabled it.
   */

  if (consent.analytics === true) {

    enableAnalytics();

  } else {

    disableAnalytics();
  }


  /*
   * Marketing
   */

  if (consent.marketing === true) {

    enableMarketing();

  } else {

    disableMarketing();
  }
}


/* ---------------------------------------
   Analytics
--------------------------------------- */

function enableAnalytics() {

  console.log(
    "[Consent] Analytics enabled"
  );


  /*
   * Example:
   *
   * Load Google Analytics here.
   *
   * Do NOT load the analytics script
   * before consent is granted.
   *
   * Example:
   *
   * const script =
   * document.createElement("script");
   *
   * script.src =
   * "https://www.googletagmanager.com/gtag/js?id=YOUR_ID";
   *
   * document.head.appendChild(script);
   */
}


function disableAnalytics() {

  console.log(
    "[Consent] Analytics disabled"
  );
}


/* ---------------------------------------
   Marketing
--------------------------------------- */

function enableMarketing() {

  console.log(
    "[Consent] Marketing enabled"
  );


  /*
   * Load your marketing/pixel scripts
   * here only after consent.
   */
}


function disableMarketing() {

  console.log(
    "[Consent] Marketing disabled"
  );
}


/* ---------------------------------------
   Event listeners
--------------------------------------- */

acceptButton.addEventListener(
  "click",
  acceptAll
);

rejectButton.addEventListener(
  "click",
  rejectOptional
);

manageButton.addEventListener(
  "click",
  openPreferences
);

saveButton.addEventListener(
  "click",
  savePreferences
);

closeButton.addEventListener(
  "click",
  closePreferences
);

overlay.addEventListener(
  "click",
  closePreferences
);

privacyButton.addEventListener(
  "click",
  openPreferences
);


/* ---------------------------------------
   Escape key
--------------------------------------- */

document.addEventListener(
  "keydown",
  function (event) {

    if (
      event.key === "Escape" &&
      modal.classList.contains("active")
    ) {

      closePreferences();
    }

  }
);


/* ---------------------------------------
   Initialisation
--------------------------------------- */

(function initCookieConsent() {

  const consent = getConsent();

  if (!consent) {

    showBanner();

  } else {

    hideBanner();

    applyConsent();
  }

})();
