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
 *   .savePreferences(p)  -> save a specific choice
 *   .getConsent()        -> current stored consent object, or null
 *   .hasConsent(cat)     -> boolean for category
 *   .resetConsent()      -> clears consent + re-shows banner
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'site_cookie_consent';
  var CONSENT_VERSION = '2.0';
  var EXPIRY_DAYS = 180;
  var EXPIRY_MS = EXPIRY_DAYS * 24 * 60 * 60 * 1000;

  var COOKIE_POLICY_URL = '/legal/cookie-policy';
  var PRIVACY_POLICY_URL = '/legal/privacy-policy';
  var TERMS_URL = '/legal/terms-of-service';

  var _memoryConsent = null;

  function getRootDomain() {
    var host = window.location.hostname;
    if (!host || host === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      return '';
    }
    var parts = host.split('.');
    if (parts.length > 2) {
      return '.' + parts.slice(-2).join('.');
    }
    if (parts.length === 2) {
      return '.' + host;
    }
    return '';
  }

  function getCookie(name) {
    try {
      var match = document.cookie.match(new RegExp('(^|;\\s*)' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[2]) : null;
    } catch (e) {
      return null;
    }
  }

  function setCookie(name, value, days) {
    try {
      var rootDomain = getRootDomain();
      var domainAttr = rootDomain ? '; domain=' + rootDomain : '';
      var maxAge = days ? '; max-age=' + (days * 24 * 60 * 60) : '; max-age=' + (180 * 24 * 60 * 60);
      var secure = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = name + '=' + encodeURIComponent(value) + '; path=/' + domainAttr + maxAge + '; SameSite=Lax' + secure;
    } catch (e) {}
  }

  function deleteCookie(name) {
    try {
      var rootDomain = getRootDomain();
      var domainAttr = rootDomain ? '; domain=' + rootDomain : '';
      document.cookie = name + '=; path=/; max-age=0' + domainAttr;
    } catch (e) {}
  }

  function storageGet(key) {
    // The consent cookie is scoped to the root domain (see getRootDomain), so it
    // is shared across every subdomain — whereas localStorage/sessionStorage are
    // per-origin and diverge between subdomains. Read the shared cookie FIRST so a
    // choice made on one subdomain (e.g. "Reject All" on euxiss.*) is honoured on
    // the others (download.*), and self-heal any stale per-origin copy left behind.
    try {
      var cookieVal = getCookie(key);
      if (cookieVal !== null) {
        try { window.localStorage.setItem(key, cookieVal); } catch (e) {}
        try { window.sessionStorage.setItem(key, cookieVal); } catch (e) {}
        return cookieVal;
      }
    } catch (e) {}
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
    try { setCookie(key, value, EXPIRY_DAYS); } catch (e) {}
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
      targeting: !!partial.targeting,
      functional: !!partial.functional,
      performance: !!partial.performance,
      // Backward compatibility aliases
      marketing: !!partial.targeting,
      analytics: !!partial.performance,
      status: partial.status || 'custom',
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

  var chevronSvg = '<svg class="sp-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>';
  var closeSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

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
      'You can read our <a href="' + COOKIE_POLICY_URL + '" class="sp-link" id="sp-policy-link">Cookie Policy</a>, ' +
      '<a href="' + PRIVACY_POLICY_URL + '" class="sp-link">Privacy Policy</a>, and ' +
      '<a href="' + TERMS_URL + '" class="sp-link">Terms of Service</a>.' +
      '</p>' +
      '<button type="button" class="sp-btn sp-btn-outline sp-btn-block sp-banner-customize" id="sp-customize-btn">Customize Cookie Settings</button>' +
      '<div class="sp-banner-actions">' +
      '<button type="button" class="sp-btn sp-btn-outline" id="sp-reject-btn">Reject All Cookies</button>' +
      '<button type="button" class="sp-btn sp-btn-primary" id="sp-accept-btn">Accept All Cookies</button>' +
      '</div>';

    return banner;
  }

  function categoryBlock(opts) {
    var rightControl = '';
    if (opts.locked) {
      rightControl = '<span class="sp-category-status">Always Active</span>';
    } else {
      var checked = opts.checked ? ' checked' : '';
      rightControl =
        '<label class="sp-switch" aria-label="' + opts.name + '">' +
        '<input type="checkbox" data-category-toggle="' + opts.key + '"' + checked + '>' +
        '<span class="sp-switch-track"></span>' +
        '<span class="sp-switch-thumb"></span>' +
        '</label>';
    }

    return (
      '<div class="sp-category" data-category="' + opts.key + '">' +
      '  <div class="sp-category-head">' +
      '    <div class="sp-category-title-wrap">' +
      chevronSvg +
      '      <div>' +
      '        <h3 class="sp-category-name">' + opts.name + '</h3>' +
      (opts.status ? '<span class="sp-category-status">' + opts.status + '</span>' : '') +
      '      </div>' +
      '    </div>' +
      rightControl +
      '  </div>' +
      '  <div class="sp-category-content">' +
      '    <p class="sp-category-desc">' + opts.desc + '</p>' +
      '  </div>' +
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

    var targetingOn = current ? (current.targeting !== undefined ? !!current.targeting : !!current.marketing) : false;
    var functionalOn = current ? !!current.functional : false;
    var performanceOn = current ? (current.performance !== undefined ? !!current.performance : !!current.analytics) : false;

    modal.innerHTML =
      '<div class="sp-modal-header">' +
      '<h2 class="sp-modal-title" id="sp-modal-title">Cookie settings</h2>' +
      '<button type="button" class="sp-modal-close" id="sp-modal-close" aria-label="Close cookie preferences">' +
      closeSvg +
      '</button>' +
      '</div>' +
      '<div class="sp-modal-body">' +
      '<p class="sp-modal-intro">Choose which cookies we\'re allowed to use. Necessary cookies are always on because the site can\'t function without them. Learn more in our <a href="' + COOKIE_POLICY_URL + '" class="sp-link">Cookie Policy</a>, <a href="' + PRIVACY_POLICY_URL + '" class="sp-link">Privacy Policy</a>, and <a href="' + TERMS_URL + '" class="sp-link">Terms of Service</a>.</p>' +
      categoryBlock({
        key: 'necessary',
        name: 'Strictly Necessary Cookies',
        desc: 'These cookies are necessary for the website to function and cannot be switched off in our systems. They are usually only set in response to actions made by you which amount to a request for services, such as setting your privacy preferences, logging in or filling in forms. You can set your browser to block or alert you about these cookies, but some parts of the site will not then work. These cookies do not store any personally identifiable information.',
        locked: true,
      }) +
      categoryBlock({
        key: 'targeting',
        name: 'Targeting Cookies',
        status: 'Optional',
        desc: 'These cookies may be set through our site by our advertising partners. They may be used by those companies to build a profile of your interests and show you relevant adverts on other sites. They do not store directly personal information, but are based on uniquely identifying your browser and internet device. If you do not allow these cookies, you will experience less targeted advertising.',
        locked: false,
        checked: targetingOn,
      }) +
      categoryBlock({
        key: 'functional',
        name: 'Functional Cookies',
        status: 'Optional',
        desc: 'These cookies enable the website to provide enhanced functionality and personalisation. They may be set by us or by third party providers whose services we have added to our pages. If you do not allow these cookies then some or all of these services may not function properly.',
        locked: false,
        checked: functionalOn,
      }) +
      categoryBlock({
        key: 'performance',
        name: 'Performance Cookies',
        status: 'Optional',
        desc: 'These cookies allow us to count visits and traffic sources so we can measure and improve the performance of our site. They help us to know which pages are the most and least popular and see how visitors move around the site. All information these cookies collect is aggregated and therefore anonymous. If you do not allow these cookies we will not know when you have visited our site, and will not be able to monitor its performance.',
        locked: false,
        checked: performanceOn,
      }) +
      '</div>' +
      '<div class="sp-modal-footer">' +
      '<button type="button" class="sp-btn sp-btn-outline" id="sp-modal-reject">Reject All</button>' +
      '<button type="button" class="sp-btn sp-btn-primary" id="sp-modal-save">Save Preferences</button>' +
      '</div>';

    // Accordion expand/collapse
    var wraps = modal.querySelectorAll('.sp-category-title-wrap');
    wraps.forEach(function (wrap) {
      wrap.addEventListener('click', function () {
        var cat = wrap.closest('.sp-category');
        if (cat) {
          cat.classList.toggle('sp-expanded');
        }
      });
    });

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
    if (els.banner) {
      els.banner.classList.add('sp-visible');
      return;
    }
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

    modal.querySelector('#sp-modal-close').addEventListener('click', function () {
      closeModal(true);
    });
    modal.querySelector('#sp-modal-reject').addEventListener('click', function () {
      var record = writeConsent({ targeting: false, functional: false, performance: false, status: 'rejected' });
      closeModal(true);
      notifyAndSync(record);
    });
    modal.querySelector('#sp-modal-save').addEventListener('click', function () {
      var targetingInput = modal.querySelector('[data-category-toggle="targeting"]');
      var functionalInput = modal.querySelector('[data-category-toggle="functional"]');
      var performanceInput = modal.querySelector('[data-category-toggle="performance"]');
      CookieConsent.savePreferences({
        targeting: targetingInput ? targetingInput.checked : false,
        functional: functionalInput ? functionalInput.checked : false,
        performance: performanceInput ? performanceInput.checked : false,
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

  function closeModal(reopenBanner) {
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

    if (reopenBanner || (!readConsent() && !els.banner)) {
      showBanner();
    }
  }

  var CookieConsent = {
    openPreferences: function () {
      hideBanner();
      openModal();
    },

    acceptAll: function () {
      var record = writeConsent({ targeting: true, functional: true, performance: true, status: 'accepted' });
      hideBanner();
      closeModal(false);
      notifyAndSync(record);
      return record;
    },

    rejectAll: function () {
      var record = writeConsent({ targeting: false, functional: false, performance: false, status: 'rejected' });
      hideBanner();
      closeModal(false);
      notifyAndSync(record);
      return record;
    },

    savePreferences: function (prefs) {
      prefs = prefs || {};
      var record = writeConsent({
        targeting: !!prefs.targeting,
        functional: !!prefs.functional,
        performance: !!prefs.performance,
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
      try { deleteCookie(STORAGE_KEY); } catch (e) {}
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
    if (!current || current.status !== 'accepted') {
      showBanner();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
