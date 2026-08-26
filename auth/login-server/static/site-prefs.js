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

  var COOKIE_POLICY_URL = '/privacy/cookies';
  var PRIVACY_POLICY_URL = '/privacy';
  var TERMS_URL = '/terms';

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
      targeting: !!partial.targeting,
      functional: !!partial.functional,
      performance: !!partial.performance,
      // Backward compatibility aliases:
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
  var closeSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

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

  /* ==========================================================================
     Banner Construction
     ========================================================================== */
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
      '<div class="sp-banner-header">' +
      '  <h2 class="sp-banner-title" id="sp-banner-title">Cookie Preferences</h2>' +
      '  <button type="button" class="sp-banner-close" id="sp-banner-close" aria-label="Close">' +
      closeSvg +
      '  </button>' +
      '</div>' +
      '<p class="sp-banner-desc" id="sp-banner-desc">' +
      'Essential cookies keep the site working and stay on. Optional cookies help with performance and advertising — accept, reject, or manage them. Learn more in our ' +
      '<a href="' + COOKIE_POLICY_URL + '" class="sp-link">Cookie Policy</a>, ' +
      '<a href="' + PRIVACY_POLICY_URL + '" class="sp-link">Privacy Policy</a>, and ' +
      '<a href="' + TERMS_URL + '" class="sp-link">Terms of Service</a>.' +
      '</p>' +
      '<div class="sp-banner-actions">' +
      '  <button type="button" class="sp-btn sp-btn-dark sp-btn-block" id="sp-customize-btn">Customize Cookie Settings</button>' +
      '  <div class="sp-banner-btn-row">' +
      '    <button type="button" class="sp-btn sp-btn-dark" id="sp-banner-reject">Reject All</button>' +
      '    <button type="button" class="sp-btn sp-btn-light" id="sp-banner-accept">Accept all</button>' +
      '  </div>' +
      '</div>';

    return banner;
  }

  /* ==========================================================================
     Modal Category Accordion
     ========================================================================== */
  function categoryAccordionItem(opts) {
    var rightControl = '';
    if (opts.alwaysActive) {
      rightControl = '<span class="sp-status-always">Always Active</span>';
    } else {
      var checkedAttr = opts.checked ? ' checked' : '';
      rightControl =
        '<label class="sp-switch" aria-label="' + opts.name + '">' +
        '<input type="checkbox" data-category-toggle="' + opts.key + '"' + checkedAttr + '>' +
        '<span class="sp-switch-track"></span>' +
        '<span class="sp-switch-thumb"></span>' +
        '</label>';
    }

    return (
      '<div class="sp-accordion-item" data-category="' + opts.key + '">' +
      '  <div class="sp-accordion-head">' +
      '    <button type="button" class="sp-accordion-trigger" aria-expanded="false">' +
      chevronSvg +
      '      <span class="sp-accordion-name">' + opts.name + '</span>' +
      '    </button>' +
      '    <div class="sp-accordion-right">' +
      rightControl +
      '    </div>' +
      '  </div>' +
      '  <div class="sp-accordion-content">' +
      '    <p class="sp-accordion-desc">' + opts.desc + '</p>' +
      '  </div>' +
      '</div>'
    );
  }

  /* ==========================================================================
     Modal Construction
     ========================================================================== */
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
      '  <h2 class="sp-modal-title" id="sp-modal-title">Cookie Preferences</h2>' +
      '  <button type="button" class="sp-modal-close" id="sp-modal-close" aria-label="Close">' +
      closeSvg +
      '  </button>' +
      '</div>' +
      '<div class="sp-modal-body">' +
      '  <p class="sp-modal-intro">' +
      'We use cookies and similar technologies to provide our services, measure performance, and support advertising. Essential cookies are required for the site to work and cannot be turned off. You can allow or reject optional cookies below. Learn more in our ' +
      '<a href="' + COOKIE_POLICY_URL + '" class="sp-link">Cookie Policy</a>, ' +
      '<a href="' + PRIVACY_POLICY_URL + '" class="sp-link">Privacy Policy</a>, and ' +
      '<a href="' + TERMS_URL + '" class="sp-link">Terms of Service</a>.' +
      '  </p>' +
      '  <div class="sp-accordion-list">' +
      categoryAccordionItem({
        key: 'necessary',
        name: 'Strictly Necessary Cookies',
        alwaysActive: true,
        desc: 'These cookies are necessary for the website to function and cannot be switched off in our systems. They are usually only set in response to actions made by you which amount to a request for services, such as setting your privacy preferences, logging in or filling in forms. You can set your browser to block or alert you about these cookies, but some parts of the site will not then work. These cookies do not store any personally identifiable information.',
      }) +
      categoryAccordionItem({
        key: 'targeting',
        name: 'Targeting Cookies',
        checked: targetingOn,
        desc: 'These cookies may be set through our site by our advertising partners. They may be used by those companies to build a profile of your interests and show you relevant adverts on other sites. They do not store directly personal information, but are based on uniquely identifying your browser and internet device. If you do not allow these cookies, you will experience less targeted advertising.',
      }) +
      categoryAccordionItem({
        key: 'functional',
        name: 'Functional Cookies',
        checked: functionalOn,
        desc: 'These cookies enable the website to provide enhanced functionality and personalisation. They may be set by us or by third party providers whose services we have added to our pages. If you do not allow these cookies then some or all of these services may not function properly.',
      }) +
      categoryAccordionItem({
        key: 'performance',
        name: 'Performance Cookies',
        checked: performanceOn,
        desc: 'These cookies allow us to count visits and traffic sources so we can measure and improve the performance of our site. They help us to know which pages are the most and least popular and see how visitors move around the site. All information these cookies collect is aggregated and therefore anonymous. If you do not allow these cookies we will not know when you have visited our site, and will not be able to monitor its performance.',
      }) +
      '  </div>' +
      '</div>' +
      '<div class="sp-modal-footer">' +
      '  <div class="sp-footer-left">' +
      '    <button type="button" class="sp-btn sp-btn-dark" id="sp-modal-reject">Reject All</button>' +
      '    <button type="button" class="sp-btn sp-btn-dark" id="sp-modal-accept">Accept all</button>' +
      '  </div>' +
      '  <div class="sp-footer-right">' +
      '    <button type="button" class="sp-btn sp-btn-light" id="sp-modal-save">Save preferences</button>' +
      '  </div>' +
      '</div>';

    // Attach Accordion Toggle Click Handlers
    var triggers = modal.querySelectorAll('.sp-accordion-trigger');
    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        var item = trigger.closest('.sp-accordion-item');
        if (item) {
          var isExpanded = item.classList.toggle('sp-expanded');
          trigger.setAttribute('aria-expanded', String(isExpanded));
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
    if (els.banner) return;
    lastFocusedEl = document.activeElement;

    var banner = buildBanner();
    document.body.appendChild(banner);
    els.banner = banner;

    banner.querySelector('#sp-banner-close').addEventListener('click', function () {
      hideBanner();
    });
    banner.querySelector('#sp-customize-btn').addEventListener('click', function () {
      CookieConsent.openPreferences();
    });
    banner.querySelector('#sp-banner-reject').addEventListener('click', function () {
      CookieConsent.rejectAll();
    });
    banner.querySelector('#sp-banner-accept').addEventListener('click', function () {
      CookieConsent.acceptAll();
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
    }, 300);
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
    modal.querySelector('#sp-modal-accept').addEventListener('click', function () {
      CookieConsent.acceptAll();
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
    }, 250);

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
      var record = writeConsent({ targeting: true, functional: true, performance: true, status: 'accepted' });
      hideBanner();
      closeModal();
      notifyAndSync(record);
      return record;
    },

    rejectAll: function () {
      var record = writeConsent({ targeting: false, functional: false, performance: false, status: 'rejected' });
      hideBanner();
      closeModal();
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
