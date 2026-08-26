/* eslint-disable */
/**
 * Cookie Settings / Cookie Consent
 * ----------------------------------------------------------------------
 * Vanilla JS, no build step, no dependencies (kept ES5-ish so this also
 * runs fine in older in-app WebViews, same constraint as dialog.js).
 *
 * Public API (window.CookieConsent):
 *   .openPreferences()   -> open the customize modal
 *   .acceptAll()         -> accept all categories
 *   .rejectAll()         -> reject all optional categories
 *   .savePreferences(p)  -> save a specific {analytics, marketing} choice
 *   .getConsent()         -> current stored consent object, or null
 *   .hasConsent(category) -> boolean for 'analytics' | 'marketing'
 *   .resetConsent()       -> developer helper, clears consent + re-shows banner
 *
 * Storage: a single localStorage key (STORAGE_KEY). Never touches auth /
 * session cookies or any other localStorage key.
 *
 * Consumers can also listen for the 'cookieconsent:change' event on
 * `window` to know when to lazily load analytics/marketing scripts.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'site_cookie_consent';
  var CONSENT_VERSION = '1.0';
  var EXPIRY_DAYS = 180; // configurable — see EXPIRY_DAYS above
  var EXPIRY_MS = EXPIRY_DAYS * 24 * 60 * 60 * 1000;

  var COOKIE_POLICY_URL = '/privacy/cookies';

  // ------------------------------------------------------------------
  // Storage helpers — with sessionStorage + memory fallback for
  // Brave Browser (Shield blocks localStorage in some privacy modes).
  // Priority: localStorage → sessionStorage → in-memory (session only)
  // ------------------------------------------------------------------

  var _memoryConsent = null; // last-resort in-memory fallback

  function storageGet(key) {
    // 1. Try localStorage (persistent, survives page reload)
    try {
      var v = window.localStorage.getItem(key);
      if (v !== null) return v;
    } catch (e) {}
    // 2. Try sessionStorage (Brave with Shields partial-block)
    try {
      var v2 = window.sessionStorage.getItem(key);
      if (v2 !== null) return v2;
    } catch (e) {}
    // 3. In-memory fallback (lost on tab close, but banner won't reappear mid-session)
    return _memoryConsent;
  }

  function storageSet(key, value) {
    var ok = false;
    try { window.localStorage.setItem(key, value); ok = true; } catch (e) {}
    try { window.sessionStorage.setItem(key, value); ok = true; } catch (e) {}
    // Always keep in-memory copy as last resort
    _memoryConsent = value;
    return ok;
  }

  function safeParse(raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function readConsent() {
    var raw = storageGet(STORAGE_KEY);
    if (!raw) return null;

    var parsed = safeParse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    if (parsed.version !== CONSENT_VERSION) return null; // version bump -> re-consent

    if (parsed.updatedAt) {
      var updatedAt = new Date(parsed.updatedAt).getTime();
      if (!isNaN(updatedAt) && Date.now() - updatedAt > EXPIRY_MS) {
        return null; // expired -> re-consent, but we leave the record itself alone
      }
    }

    return parsed;
  }

  function writeConsent(partial) {
    var record = {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: !!partial.analytics,
      marketing: !!partial.marketing,
      status: partial.status,
      updatedAt: new Date().toISOString(),
    };
    storageSet(STORAGE_KEY, JSON.stringify(record));
    return record;
  }

  function notifyAndSync(record) {
    try {
      window.dispatchEvent(new CustomEvent('cookieconsent:change', { detail: record }));
    } catch (e) {
      // Older WebViews without CustomEvent support — degrade silently.
    }

    // Best-effort sync with the server-side marker used elsewhere in this
    // app (see /api/cookies/accept). This never blocks the UI and never
    // touches authentication/session cookies.
    if (record.status === 'accepted') {
      try {
        fetch('/api/cookies/accept', { method: 'POST', credentials: 'same-origin' }).catch(function () {});
      } catch (e) {}
    }
  }

  // ------------------------------------------------------------------
  // DOM construction
  // ------------------------------------------------------------------

  var els = {
    backdrop: null,
    banner: null,
    modal: null,
  };

  var lastFocusedEl = null;

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!attrs.hasOwnProperty(k)) continue;
        if (k === 'text') {
          node.textContent = attrs[k];
        } else if (k === 'html') {
          node.innerHTML = attrs[k];
        } else {
          node.setAttribute(k, attrs[k]);
        }
      }
    }
    (children || []).forEach(function (c) {
      if (c) node.appendChild(c);
    });
    return node;
  }

  function buildBanner() {
    var banner = el('div', {
      class: 'cc-banner',
      role: 'dialog',
      'aria-modal': 'false',
      'aria-labelledby': 'cc-banner-title',
      'aria-describedby': 'cc-banner-desc',
      id: 'cc-banner',
    });

    banner.innerHTML =
      '<h2 class="cc-banner-title" id="cc-banner-title">Cookie settings</h2>' +
      '<p class="cc-banner-desc" id="cc-banner-desc">' +
      'We use cookies to deliver and improve our services, analyze site usage, and if you agree, ' +
      'to customize or personalize your experience and market our services to you. ' +
      'You can read our <a href="' + COOKIE_POLICY_URL + '" class="cc-link" id="cc-policy-link">Cookie Policy</a> here.' +
      '</p>' +
      '<button type="button" class="cc-btn cc-btn-outline cc-btn-block cc-banner-customize" id="cc-customize-btn">Customize Cookie Settings</button>' +
      '<div class="cc-banner-actions">' +
      '<button type="button" class="cc-btn cc-btn-outline" id="cc-reject-btn">Reject All Cookies</button>' +
      '<button type="button" class="cc-btn cc-btn-primary" id="cc-accept-btn">Accept All Cookies</button>' +
      '</div>';

    return banner;
  }

  function categoryBlock(opts) {
    var disabled = opts.locked ? ' disabled' : '';
    var checked = opts.checked ? ' checked' : '';
    return (
      '<div class="cc-category" data-category="' + opts.key + '">' +
      '<div class="cc-category-head">' +
      '<div>' +
      '<h3 class="cc-category-name">' + opts.name + '</h3>' +
      '<span class="cc-category-status">' + opts.status + '</span>' +
      '</div>' +
      '<label class="cc-switch">' +
      '<input type="checkbox" data-category-toggle="' + opts.key + '"' + disabled + checked +
      ' aria-label="' + opts.name + '">' +
      '<span class="cc-switch-track"></span>' +
      '<span class="cc-switch-thumb"></span>' +
      '</label>' +
      '</div>' +
      '<p class="cc-category-desc">' + opts.desc + '</p>' +
      '</div>'
    );
  }

  function buildModal(current) {
    var modal = el('div', {
      class: 'cc-modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'cc-modal-title',
      id: 'cc-modal',
    });

    var analyticsOn = current ? !!current.analytics : false;
    var marketingOn = current ? !!current.marketing : false;

    modal.innerHTML =
      '<div class="cc-modal-header">' +
      '<h2 class="cc-modal-title" id="cc-modal-title">Cookie settings</h2>' +
      '<button type="button" class="cc-modal-close" id="cc-modal-close" aria-label="Close cookie preferences">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
      '</button>' +
      '</div>' +
      '<div class="cc-modal-body">' +
      '<p class="cc-modal-intro">Choose which cookies we\'re allowed to use. Necessary cookies are always on because the site can\'t function without them. You can change these choices at any time.</p>' +
      categoryBlock({
        key: 'necessary',
        name: 'Necessary Cookies',
        status: 'Always Active',
        desc: 'These cookies are required for essential functionality such as authentication, security, sessions, and basic site preferences.',
        locked: true,
        checked: true,
      }) +
      categoryBlock({
        key: 'analytics',
        name: 'Analytics Cookies',
        status: 'Optional',
        desc: 'These cookies help us understand website usage, traffic, performance, and how users interact with the service.',
        locked: false,
        checked: analyticsOn,
      }) +
      categoryBlock({
        key: 'marketing',
        name: 'Marketing Cookies',
        status: 'Optional',
        desc: 'These cookies may be used to measure marketing campaigns, understand campaign performance, and provide more relevant marketing experiences.',
        locked: false,
        checked: marketingOn,
      }) +
      '</div>' +
      '<div class="cc-modal-footer">' +
      '<button type="button" class="cc-btn cc-btn-outline" id="cc-modal-reject">Reject All</button>' +
      '<button type="button" class="cc-btn cc-btn-primary" id="cc-modal-save">Save Preferences</button>' +
      '</div>';

    return modal;
  }

  // ------------------------------------------------------------------
  // Focus trap / a11y helpers
  // ------------------------------------------------------------------

  function focusableEls(container) {
    var selector = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
    return Array.prototype.slice.call(container.querySelectorAll(selector));
  }

  function trapFocus(container, evt) {
    if (evt.key !== 'Tab') return;
    var focusable = focusableEls(container);
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (evt.shiftKey && document.activeElement === first) {
      evt.preventDefault();
      last.focus();
    } else if (!evt.shiftKey && document.activeElement === last) {
      evt.preventDefault();
      first.focus();
    }
  }

  function lockScroll() {
    document.body.classList.add('cc-lock-scroll');
  }
  function unlockScroll() {
    if (!els.banner && !els.modal) {
      document.body.classList.remove('cc-lock-scroll');
    }
  }

  // ------------------------------------------------------------------
  // Banner lifecycle
  // ------------------------------------------------------------------

  function showBanner() {
    if (els.banner) return;
    lastFocusedEl = document.activeElement;

    var banner = buildBanner();
    document.body.appendChild(banner);
    els.banner = banner;

    banner.querySelector('#cc-accept-btn').addEventListener('click', function () {
      CookieConsent.acceptAll();
    });
    banner.querySelector('#cc-reject-btn').addEventListener('click', function () {
      CookieConsent.rejectAll();
    });
    banner.querySelector('#cc-customize-btn').addEventListener('click', function () {
      CookieConsent.openPreferences();
    });

    // rAF so the transition actually animates in from its initial state.
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        banner.classList.add('cc-visible');
      });
    });
  }

  function hideBanner() {
    if (!els.banner) return;
    var banner = els.banner;
    banner.classList.remove('cc-visible');
    els.banner = null;
    window.setTimeout(function () {
      if (banner.parentNode) banner.parentNode.removeChild(banner);
    }, 320);
  }

  // ------------------------------------------------------------------
  // Modal lifecycle
  // ------------------------------------------------------------------

  function onModalKeydown(evt) {
    if (evt.key === 'Escape') {
      evt.preventDefault();
      closeModal();
      return;
    }
    if (els.modal) trapFocus(els.modal, evt);
  }

  function openModal() {
    if (els.modal) return;
    lastFocusedEl = document.activeElement;

    var backdrop = el('div', { class: 'cc-backdrop', id: 'cc-backdrop' });
    document.body.appendChild(backdrop);
    els.backdrop = backdrop;
    backdrop.addEventListener('click', closeModal);

    var current = readConsent();
    var modal = buildModal(current);
    document.body.appendChild(modal);
    els.modal = modal;

    modal.querySelector('#cc-modal-close').addEventListener('click', closeModal);
    modal.querySelector('#cc-modal-reject').addEventListener('click', function () {
      CookieConsent.rejectAll();
    });
    modal.querySelector('#cc-modal-save').addEventListener('click', function () {
      var analyticsInput = modal.querySelector('[data-category-toggle="analytics"]');
      var marketingInput = modal.querySelector('[data-category-toggle="marketing"]');
      CookieConsent.savePreferences({
        analytics: analyticsInput ? analyticsInput.checked : false,
        marketing: marketingInput ? marketingInput.checked : false,
      });
    });

    lockScroll();
    document.addEventListener('keydown', onModalKeydown, true);

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        backdrop.classList.add('cc-visible');
        modal.classList.add('cc-visible');
        var closeBtn = modal.querySelector('#cc-modal-close');
        if (closeBtn) closeBtn.focus();
      });
    });
  }

  function closeModal() {
    if (!els.modal) return;
    var modal = els.modal;
    var backdrop = els.backdrop;

    modal.classList.remove('cc-visible');
    if (backdrop) backdrop.classList.remove('cc-visible');
    els.modal = null;
    els.backdrop = null;

    document.removeEventListener('keydown', onModalKeydown, true);
    unlockScroll();

    window.setTimeout(function () {
      if (modal.parentNode) modal.parentNode.removeChild(modal);
      if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    }, 260);

    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }

    // If neither the banner nor a stored consent exists (e.g. user hit
    // Escape without choosing anything), bring the banner back so the
    // choice isn't silently skipped.
    if (!readConsent() && !els.banner) {
      showBanner();
    }
  }

  // ------------------------------------------------------------------
  // Public API
  // ------------------------------------------------------------------

  var CookieConsent = {
    openPreferences: function () {
      hideBanner();
      openModal();
    },

    acceptAll: function () {
      var record = writeConsent({ analytics: true, marketing: true, status: 'accepted' });
      hideBanner();
      closeModal();
      notifyAndSync(record);
      return record;
    },

    rejectAll: function () {
      var record = writeConsent({ analytics: false, marketing: false, status: 'rejected' });
      hideBanner();
      closeModal();
      notifyAndSync(record);
      return record;
    },

    savePreferences: function (prefs) {
      prefs = prefs || {};
      var record = writeConsent({
        analytics: !!prefs.analytics,
        marketing: !!prefs.marketing,
        status: 'custom',
      });
      hideBanner();
      closeModal();
      notifyAndSync(record);
      return record;
    },

    getConsent: function () {
      return readConsent();
    },

    hasConsent: function (category) {
      var record = readConsent();
      if (!record) return false;
      if (category === 'necessary') return true;
      return !!record[category];
    },

    // Developer helper — only clears the consent preference, never touches
    // authentication/session cookies or any other storage key.
    resetConsent: function () {
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      try { window.sessionStorage.removeItem(STORAGE_KEY); } catch (e) {}
      _memoryConsent = null;
      hideBanner();
      closeModal();
      showBanner();
    },
  };

  window.CookieConsent = CookieConsent;

  // ------------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------------

  function boot() {
    var current = readConsent();
    if (!current) {
      showBanner();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
