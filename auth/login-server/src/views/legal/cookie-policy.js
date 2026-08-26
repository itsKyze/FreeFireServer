'use strict';

const config = require('./config');
const { renderLegalLayout } = require('./legal-layout');

function renderCookiePolicy() {
  const toc = [
    { id: 'what-are-cookies', title: '1. What Are Cookies & Storage?' },
    { id: 'how-we-use-cookies', title: '2. How We Use Storage Tech' },
    { id: 'cookie-inventory', title: '3. Inventory of Active Cookies' },
    { id: 'cookie-categories', title: '4. Categories of Cookies' },
    { id: 'managing-preferences', title: '5. Managing Preferences' },
    { id: 'browser-controls', title: '6. Browser Cookie Controls' },
    { id: 'third-party-cookies', title: '7. Third-Party Technologies' },
    { id: 'retention-duration', title: '8. Storage Duration & Expiry' },
    { id: 'changes-to-policy', title: '9. Changes to This Policy' },
    { id: 'contact-us', title: '10. Contact Information' },
  ];

  const contentHtml = `
    <!-- Key Takeaways Callout -->
    <div class="callout-box info">
      <div class="callout-header">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        <span>Cookie Practices in Brief</span>
      </div>
      <p>
        FreeFireServer only uses cookies and browser local storage that are essential for authentication, security validation, and saving your visual theme preferences. We do not use third-party advertising trackers, marketing pixels, or commercial data-harvesting cookies. You can adjust optional settings at any time using our built-in preferences modal.
      </p>
    </div>

    <!-- Section 1 -->
    <section id="what-are-cookies">
      <div class="section-header-wrap">
        <span class="section-num">01</span>
        <h2 class="section-heading">
          <span>What Are Cookies &amp; Web Storage?</span>
          <a href="#what-are-cookies" class="section-anchor-link" aria-label="Link to Section 1">#</a>
        </h2>
      </div>
      <p>
        <strong>Cookies</strong> are small alphanumeric text files placed on your computer, smartphone, or tablet by websites that you visit. They are widely used by modern web platforms to make websites function efficiently, retain user preferences, and provide session security.
      </p>
      <p>
        In addition to standard HTTP cookies, modern web applications utilize related web storage technologies:
      </p>
      <ul>
        <li><strong>Local Storage (<code>localStorage</code>):</strong> Browser storage that retains data across browser tabs and sessions until intentionally cleared by the user or script. Used primarily for long-term preferences like dark mode and cookie consent state.</li>
        <li><strong>Session Storage (<code>sessionStorage</code>):</strong> Browser storage that expires automatically as soon as the current browser tab or window is closed. Used for temporary pairing flows.</li>
      </ul>
    </section>

    <!-- Section 2 -->
    <section id="how-we-use-cookies">
      <div class="section-header-wrap">
        <span class="section-num">02</span>
        <h2 class="section-heading">
          <span>How FreeFireServer Uses Storage Technologies</span>
          <a href="#how-we-use-cookies" class="section-anchor-link" aria-label="Link to Section 2">#</a>
        </h2>
      </div>
      <p>
        We employ cookies and browser storage strictly for legitimate, functional purposes:
      </p>
      <ul>
        <li><strong>Session Authentication:</strong> Maintaining your authenticated state as you navigate between player dashboards and access key pages.</li>
        <li><strong>Anti-Abuse &amp; Security:</strong> Preventing CSRF (Cross-Site Request Forgery), replay attacks, and bot automation during registration and key verification.</li>
        <li><strong>Interface Customization:</strong> Remembering your chosen color scheme (Dark / Light theme) and sound settings.</li>
        <li><strong>Consent Memory:</strong> Storing your cookie banner choices so you are not prompted repeatedly on every page load.</li>
      </ul>
    </section>

    <!-- Section 3 -->
    <section id="cookie-inventory">
      <div class="section-header-wrap">
        <span class="section-num">03</span>
        <h2 class="section-heading">
          <span>Inventory of Active Cookies &amp; Storage Keys</span>
          <a href="#cookie-inventory" class="section-anchor-link" aria-label="Link to Section 3">#</a>
        </h2>
      </div>
      <p>
        The following table lists the exact cookies and storage keys utilized across the FreeFireServer web portals:
      </p>

      <div class="table-container">
        <table class="legal-table">
          <thead>
            <tr>
              <th>Key / Name</th>
              <th>Type</th>
              <th>Provider</th>
              <th>Purpose</th>
              <th>Duration</th>
              <th>Category</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>euxiss_session</code> / <code>token</code></td>
              <td>HTTP Cookie / LocalStorage</td>
              <td>FreeFireServer (First-party)</td>
              <td>Stores encrypted JWT token to keep player authenticated across dashboards.</td>
              <td>30 Days</td>
              <td><span class="section-num" style="font-size: 11px;">Necessary</span></td>
            </tr>
            <tr>
              <td><code>site_cookie_consent</code></td>
              <td>LocalStorage / Cookie</td>
              <td>FreeFireServer (First-party)</td>
              <td>Records your cookie category consent preferences (Necessary / Analytics / Marketing).</td>
              <td>180 Days</td>
              <td><span class="section-num" style="font-size: 11px;">Necessary</span></td>
            </tr>
            <tr>
              <td><code>site_prefs</code></td>
              <td>LocalStorage</td>
              <td>FreeFireServer (First-party)</td>
              <td>Preserves UI theme preferences (dark mode / light mode) and sound effects toggles.</td>
              <td>Persistent</td>
              <td><span class="section-num" style="font-size: 11px;">Functional</span></td>
            </tr>
            <tr>
              <td><code>pair_id</code> / <code>guest_id</code></td>
              <td>SessionStorage</td>
              <td>FreeFireServer (First-party)</td>
              <td>Transient identifier used during Discord OAuth authentication and registration pairing.</td>
              <td>Session only</td>
              <td><span class="section-num" style="font-size: 11px;">Necessary</span></td>
            </tr>
            <tr>
              <td><code>__cf_bm</code> / <code>cf_clearance</code></td>
              <td>HTTP Cookie</td>
              <td>Cloudflare (Third-party CDN)</td>
              <td>Cloudflare bot management token used to distinguish humans from automated attack bots.</td>
              <td>30 Min – 1 Year</td>
              <td><span class="section-num" style="font-size: 11px;">Security</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Section 4 -->
    <section id="cookie-categories">
      <div class="section-header-wrap">
        <span class="section-num">04</span>
        <h2 class="section-heading">
          <span>Categories of Cookies</span>
          <a href="#cookie-categories" class="section-anchor-link" aria-label="Link to Section 4">#</a>
        </h2>
      </div>

      <h3>A. Strictly Necessary Cookies (Always Enabled)</h3>
      <p>
        These cookies are essential for the fundamental operation of our website and game portals. Without these cookies, services like login authentication, access key redemption, and DDoS mitigation cannot function. They cannot be deactivated.
      </p>

      <h3>B. Functional &amp; Preference Cookies (Optional)</h3>
      <p>
        These cookies allow our website to remember choices you make (such as dark theme preference, UI layout switches, or audio settings) to provide an enhanced, personalized user experience.
      </p>

      <h3>C. Analytics &amp; Performance Cookies (Optional &amp; Disabled by Default)</h3>
      <p>
        These cookies help us understand aggregate visitor traffic, page load durations, and error rates so we can optimize server performance. All analytics telemetry is strictly anonymized without individual profiling.
      </p>

      <h3>D. Advertising &amp; Marketing Cookies (Not Used)</h3>
      <div class="callout-box info">
        <div class="callout-header">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <span>Zero Commercial Advertising Trackers</span>
        </div>
        <p>
          FreeFireServer does NOT deploy commercial ad-tracking cookies, Google AdSense pixels, Facebook Pixel trackers, or behavioral marketing beacons.
        </p>
      </div>
    </section>

    <!-- Section 5 -->
    <section id="managing-preferences">
      <div class="section-header-wrap">
        <span class="section-num">05</span>
        <h2 class="section-heading">
          <span>Managing Your Cookie Preferences</span>
          <a href="#managing-preferences" class="section-anchor-link" aria-label="Link to Section 5">#</a>
        </h2>
      </div>
      <p>
        You have complete control over optional cookies. You can open our dedicated Cookie Preferences Modal at any time by clicking the button below or via the "Privacy Choices" link in the footer of any page:
      </p>

      <div class="pref-action-card">
        <div>
          <strong style="color: var(--text-main); font-size: 15px; font-family: 'Outfit', sans-serif;">Interactive Cookie Settings Modal</strong>
          <p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">
            Toggle optional categories or update your consent settings instantly.
          </p>
        </div>
        <button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
          <span>Open Cookie Preferences</span>
        </button>
      </div>
    </section>

    <!-- Section 6 -->
    <section id="browser-controls">
      <div class="section-header-wrap">
        <span class="section-num">06</span>
        <h2 class="section-heading">
          <span>Browser-Level Cookie Controls</span>
          <a href="#browser-controls" class="section-anchor-link" aria-label="Link to Section 6">#</a>
        </h2>
      </div>
      <p>
        In addition to our on-site preference manager, most web browsers enable you to block, delete, or manage cookies through their configuration settings:
      </p>
      <ul>
        <li><strong>Google Chrome:</strong> Settings &gt; Privacy and Security &gt; Third-party cookies.</li>
        <li><strong>Mozilla Firefox:</strong> Settings &gt; Privacy &amp; Security &gt; Cookies and Site Data.</li>
        <li><strong>Apple Safari:</strong> Preferences &gt; Privacy &gt; Manage Website Data.</li>
        <li><strong>Microsoft Edge:</strong> Settings &gt; Cookies and site permissions &gt; Manage and delete cookies and site data.</li>
        <li><strong>Brave Browser:</strong> Brave Shields provides built-in blocking of third-party cookies and trackers by default.</li>
      </ul>
      <p style="font-size: 13px; color: var(--text-faint);">
        <em>Note:</em> Disabling strictly necessary cookies in your browser may cause authentication sessions to fail and prevent you from signing in or generating access keys.
      </p>
    </section>

    <!-- Section 7 -->
    <section id="third-party-cookies">
      <div class="section-header-wrap">
        <span class="section-num">07</span>
        <h2 class="section-heading">
          <span>Third-Party Technologies &amp; CDNs</span>
          <a href="#third-party-cookies" class="section-anchor-link" aria-label="Link to Section 7">#</a>
        </h2>
      </div>
      <p>
        When you visit our websites, certain third-party services provide essential infrastructure capabilities:
      </p>
      <ul>
        <li><strong>Cloudflare:</strong> Cloudflare sets essential security cookies (<code>__cf_bm</code>) to identify malicious traffic and protect our origin servers from layer-7 DDoS floods.</li>
        <li><strong>Discord OAuth:</strong> When authenticating via Discord, Discord may set session cookies on its own domain (<code>discord.com</code>) to manage your login state on their platform.</li>
      </ul>
    </section>

    <!-- Section 8 -->
    <section id="retention-duration">
      <div class="section-header-wrap">
        <span class="section-num">08</span>
        <h2 class="section-heading">
          <span>Storage Duration &amp; Expiry</span>
          <a href="#retention-duration" class="section-anchor-link" aria-label="Link to Section 8">#</a>
        </h2>
      </div>
      <p>
        Session cookies are automatically purged when you close your web browser. Persistent cookies and local storage records remain on your device for their designated duration (e.g. 180 days for cookie preferences) or until you manually clear your browser cache and cookies.
      </p>
    </section>

    <!-- Section 9 -->
    <section id="changes-to-policy">
      <div class="section-header-wrap">
        <span class="section-num">09</span>
        <h2 class="section-heading">
          <span>Changes to This Cookie Policy</span>
          <a href="#changes-to-policy" class="section-anchor-link" aria-label="Link to Section 9">#</a>
        </h2>
      </div>
      <p>
        We may update this Cookie Policy from time to time to reflect modifications in our technology stack or legal requirements. When updates occur, we will adjust the "Last Updated" date at the top of this document.
      </p>
      <p>
        If we introduce new non-essential cookie categories, we will re-prompt you through our cookie consent banner to capture your updated preferences.
      </p>
    </section>

    <!-- Section 10 -->
    <section id="contact-us">
      <div class="section-header-wrap">
        <span class="section-num">10</span>
        <h2 class="section-heading">
          <span>Contact &amp; Inquiries</span>
          <a href="#contact-us" class="section-anchor-link" aria-label="Link to Section 10">#</a>
        </h2>
      </div>
      <p>
        If you have questions regarding our cookie practices or need assistance managing your storage settings, please contact our team:
      </p>
      <ul>
        <li><strong>Privacy Support Email:</strong> <code>${config.privacyEmail}</code></li>
        <li><strong>General Support:</strong> <code>${config.supportEmail}</code></li>
        <li><strong>Discord Support:</strong> <a href="${config.discordUrl}" target="_blank" rel="noopener noreferrer">${config.discordUrl}</a></li>
      </ul>
    </section>
  `;

  return renderLegalLayout({
    activePage: 'cookies',
    title: 'Cookie Policy',
    subtitle: 'Learn how FreeFireServer uses necessary cookies and local storage to secure player sessions and preserve interface preferences.',
    pageDescription: 'Cookie Policy for FreeFireServer (PROJECT EUXISS) outlining essential cookies, local storage keys, durations, and preference controls.',
    readingTime: '5 min read',
    toc,
    contentHtml,
    prevDoc: {
      title: 'Privacy Policy',
      href: config.routes.privacy,
    },
    nextDoc: {
      title: 'Terms of Service',
      href: config.routes.terms,
    },
  });
}

module.exports = renderCookiePolicy;
