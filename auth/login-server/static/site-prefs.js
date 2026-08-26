/* eslint-disable */
/**
 * Site Privacy & Cookie Settings
 * ----------------------------------------------------------------------
 * Resilient to Brave Shields, adblockers, and strict privacy modes.
 *
 * Public API (window.CookieConsent / window.SitePreferences):
 *   .openPreferences()   -> open the customize modal
 *   .acceptAll()         -> accept all categories
 *   .rejectAll()         -> reject all optional categories
 *   .savePreferences(p)  -> save a specific {analytics, marketing} choice
 *   .getConsent()        -> current stored consent object, or null
 *   .hasConsent(cat)     -> boolean for 'analytics' | 'marketing'
 *   .resetConsent()      -> clears consent + re-shows banner
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'site_cookie_consent';
  var CONSENT_VERSION = '1.0';
  var EXPIRY_DAYS = 180;
  var EXPIRY_MS = EXPIRY_DAYS * 24 * 60 * 60 * 1000;
  var COOKIE_POLICY_URL = '/privacy/cookies';

  var _memoryConsent = null;

  function storageGet(key) {
    try {
      var v = window.localStorage.getItem(key);
      if (v !== null) return v;
    } catch (e) {}
    try {
      var v2 = window.sessionStorage.getItem(key);
      if (v2 !== null) return v2;
    } catch (e) {}
    return _memoryConsent;
  }

  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) {}
    try { window.sessionStorage.setItem(key, value); } catch (e) {}
    _memoryConsent = value;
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

    if (parsed.version !== CONSENT_VERSION) return null;

    if (parsed.updatedAt) {
      var updatedAt = new Date(parsed.updatedAt).getTime();
      if (!isNaN(updatedAt) && Date.now() - updatedAt > EXPIRY_MS) {
        return null;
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
    } catch (e) {}

    if (record.status === 'accepted') {
      try {
        fetch('/api/cookies/accept', { method: 'POST', credentials: 'same-origin' }).catch(function () {});
      } catch (e) {}
    }
  }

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
      class: 'sp-banner',
      role: 'dialog',
      'aria-modal': 'false',
      'aria-labelledby': 'sp-banner-title',
      'aria-describedby': 'sp-banner-desc',
      id: 'sp-banner',
    });

    banner.innerHTML =
      '<h2 class="sp-banner-title" id="sp-banner-title">Cookie settings</h2>' +
      '<p class="sp-banner-desc" id="sp-banner-desc">' +
      'We use cookies to deliver and improve our services, analyze site usage, and if you agree, ' +
      'to customize or personalize your experience and market our services to you. ' +
      'You can read our <a href="' + COOKIE_POLICY_URL + '" class="sp-link" id="sp-policy-link">Cookie Policy</a> here.' +
      '</p>' +
      '<button type="button" class="sp-btn sp-btn-outline sp-btn-block sp-banner-customize" id="sp-customize-btn">Customize Cookie Settings</button>' +
      '<div class="sp-banner-actions">' +
      '<button type="button" class="sp-btn sp-btn-outline" id="sp-reject-btn">Reject All Cookies</button>' +
      '<button type="button" class="sp-btn sp-btn-primary" id="sp-accept-btn">Accept All Cookies</button>' +
      '</div>';

    return banner;
  }

  function categoryBlock(opts) {
    var disabled = opts.locked ? ' disabled' : '';
    var checked = opts.checked ? ' checked' : '';
    return (
      '<div class="sp-category" data-category="' + opts.key + '">' +
      '<div class="sp-category-head">' +
      '<div>' +
      '<h3 class="sp-category-name">' + opts.name + '</h3>' +
      '<span class="sp-category-status">' + opts.status + '</span>' +
      '</div>' +
      '<label class="sp-switch">' +
      '<input type="checkbox" data-category-toggle="' + opts.key + '"' + disabled + checked +
      ' aria-label="' + opts.name + '">' +
      '<span class="sp-switch-track"></span>' +
      '<span class="sp-switch-thumb"></span>' +
      '</label>' +
      '</div>' +
      '<p class="sp-category-desc">' + opts.desc + '</p>' +
      '</div>'
    );
  }

  function buildModal(current) {
    var modal = el('div', {
      class: 'sp-modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'sp-modal-title',
      id: 'sp-modal',
    });

    var analyticsOn = current ? !!current.analytics : false;
    var marketingOn = current ? !!current.marketing : false;

    modal.innerHTML =
      '<div class="sp-modal-header">' +
      '<h2 class="sp-modal-title" id="sp-modal-title">Cookie settings</h2>' +
      '<button type="button" class="sp-modal-close" id="sp-modal-close" aria-label="Close cookie preferences">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
      '</button>' +
      '</div>' +
      '<div class="sp-modal-body">' +
      '<p class="sp-modal-intro">Choose which cookies we\'re allowed to use. Necessary cookies are always on because the site can\'t function without them. You can change these choices at any time.</p>' +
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
      '<div class="sp-modal-footer">' +
      '<button type="button" class="sp-btn sp-btn-outline" id="sp-modal-reject">Reject All</button>' +
      '<button type="button" class="sp-btn sp-btn-primary" id="sp-modal-save">Save Preferences</button>' +
      '</div>';

    return modal;
  }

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
    document.body.classList.add('sp-lock-scroll');
  }
  function unlockScroll() {
    if (!els.banner && !els.modal) {
      document.body.classList.remove('sp-lock-scroll');
    }
  }

  function showBanner() {
    if (els.banner) return;
    lastFocusedEl = document.activeElement;

    var banner = buildBanner();
    document.body.appendChild(banner);
    els.banner = banner;

    banner.querySelector('#sp-accept-btn').addEventListener('click', function () {
      CookieConsent.acceptAll();
    });
    banner.querySelector('#sp-reject-btn').addEventListener('click', function () {
      CookieConsent.rejectAll();
    });
    banner.querySelector('#sp-customize-btn').addEventListener('click', function () {
      CookieConsent.openPreferences();
    });

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        banner.classList.add('sp-visible');
      });
    });
  }

  function hideBanner() {
    if (!els.banner) return;
    var banner = els.banner;
    banner.classList.remove('sp-visible');
    els.banner = null;
    window.setTimeout(function () {
      if (banner.parentNode) banner.parentNode.removeChild(banner);
    }, 320);
  }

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

    var backdrop = el('div', { class: 'sp-backdrop', id: 'sp-backdrop' });
    document.body.appendChild(backdrop);
    els.backdrop = backdrop;
    backdrop.addEventListener('click', closeModal);

    var current = readConsent();
    var modal = buildModal(current);
    document.body.appendChild(modal);
    els.modal = modal;

    modal.querySelector('#sp-modal-close').addEventListener('click', closeModal);
    modal.querySelector('#sp-modal-reject').addEventListener('click', function () {
      CookieConsent.rejectAll();
    });
    modal.querySelector('#sp-modal-save').addEventListener('click', function () {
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
        backdrop.classList.add('sp-visible');
        modal.classList.add('sp-visible');
        var closeBtn = modal.querySelector('#sp-modal-close');
        if (closeBtn) closeBtn.focus();
      });
    });
  }

  function closeModal() {
    if (!els.modal) return;
    var modal = els.modal;
    var backdrop = els.backdrop;

    modal.classList.remove('sp-visible');
    if (backdrop) backdrop.classList.remove('sp-visible');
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

    if (!readConsent() && !els.banner) {
      showBanner();
    }
  }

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
  window.SitePreferences = CookieConsent;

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
