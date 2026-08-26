'use strict';

const config = require('./config');
const { renderLegalLayout } = require('./legal-layout');

function renderPrivacy() {
  const toc = [
    { id: 'introduction', title: '1. Introduction & Philosophy' },
    { id: 'information-collected', title: '2. Information We Collect' },
    { id: 'collection-methods', title: '3. How We Collect Data' },
    { id: 'purpose-of-processing', title: '4. Purposes & Legal Bases' },
    { id: 'security-measures', title: '5. Security & Cryptography' },
    { id: 'data-retention', title: '6. Data Retention & Purging' },
    { id: 'cookies-storage', title: '7. Cookies & Local Storage' },
    { id: 'third-party-services', title: '8. Third-Party Services' },
    { id: 'international-transfers', title: '9. International Transfers' },
    { id: 'children-privacy', title: '10. Children’s Privacy' },
    { id: 'user-rights', title: '11. Your Rights & Data Deletion' },
    { id: 'policy-changes', title: '12. Policy Changes' },
    { id: 'contact-privacy', title: '13. Privacy Contact' },
  ];

  const contentHtml = `
    <!-- Key Takeaways Callout -->
    <div class="callout-box info">
      <div class="callout-header">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        <span>Privacy Summary at a Glance</span>
      </div>
      <p>
        FreeFireServer is committed to strict data minimization. We only collect the minimal technical identifiers necessary to register your account, route your game matchmaker connections, prevent bot abuse, and safeguard server infrastructure. We do not sell your personal data, conduct advertising profiling, or collect payment information.
      </p>
    </div>

    <!-- Section 1 -->
    <section id="introduction">
      <div class="section-header-wrap">
        <span class="section-num">01</span>
        <h2 class="section-heading">
          <span>Introduction &amp; Privacy Philosophy</span>
          <a href="#introduction" class="section-anchor-link" aria-label="Link to Section 1">#</a>
        </h2>
      </div>
      <p>
        This Privacy Policy describes how <strong>FreeFireServer</strong> (operating as <strong>PROJECT EUXISS</strong>, "we", "us", or "our") processes, protects, and stores personal and technical information collected when you access our authentication portals, access key services, client download repositories, Discord integrations, and real-time game servers.
      </p>
      <p>
        We believe privacy is a fundamental standard. Our backend architecture is designed with <em>Privacy by Design</em> principles: we collect only data that is strictly required to provide reliable multiplayer server emulation, enforce anti-cheat integrity, and mitigate denial-of-service threats.
      </p>
    </section>

    <!-- Section 2 -->
    <section id="information-collected">
      <div class="section-header-wrap">
        <span class="section-num">02</span>
        <h2 class="section-heading">
          <span>Information We Collect</span>
          <a href="#information-collected" class="section-anchor-link" aria-label="Link to Section 2">#</a>
        </h2>
      </div>
      <p>
        We do not collect sensitive demographic data, government IDs, physical addresses, or financial data. The information we process falls into three distinct categories:
      </p>

      <h3>A. Information You Voluntarily Provide</h3>
      <ul>
        <li><strong>Account Credentials:</strong> When you register directly, we collect your chosen username, in-game player nickname, and cryptographically salted password hash. We never store plaintext passwords.</li>
        <li><strong>Discord OAuth Profile Data:</strong> If you choose to link or authenticate via Discord OAuth2, we receive your Discord User ID, Discord username/avatar, and verified email address solely to establish and pair your player account.</li>
        <li><strong>Community Support Communications:</strong> If you contact our staff via Discord or email, we retain your message history and contact address to resolve your inquiry.</li>
      </ul>

      <h3>B. Technical &amp; Infrastructure Information</h3>
      <ul>
        <li><strong>Network Identifiers:</strong> Internet Protocol (IP) address, port numbers, connection timestamps, and latency/ping measurements recorded during TCP/UDP socket handshakes.</li>
        <li><strong>Client &amp; Protocol Metadata:</strong> Client version identifier (e.g. <code>1.70.x</code>), packet sequence tokens, and device architecture headers provided by the game binary during server negotiation.</li>
        <li><strong>Server Security Logs:</strong> Rate-limiting counters, HTTP request signatures, and error diagnostics generated to detect exploit payloads, replay attacks, or port floods.</li>
      </ul>

      <h3>C. Access Key &amp; Verification Data</h3>
      <ul>
        <li><strong>Access Key Hashes:</strong> Transient alphanumeric key hashes generated via our keys portal, associated with activation timestamps and route completion verification state.</li>
      </ul>

      <div class="callout-box warning">
        <div class="callout-header">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <span>No Financial or Payment Information Collected</span>
        </div>
        <p>
          FreeFireServer does NOT process credit cards, debit cards, bank accounts, or digital wallets. We do not sell virtual items or subscriptions, and we will never request your financial or payment details.
        </p>
      </div>
    </section>

    <!-- Section 3 -->
    <section id="collection-methods">
      <div class="section-header-wrap">
        <span class="section-num">03</span>
        <h2 class="section-heading">
          <span>How We Collect Information</span>
          <a href="#collection-methods" class="section-anchor-link" aria-label="Link to Section 3">#</a>
        </h2>
      </div>
      <p>
        Information is collected through the following mechanisms:
      </p>
      <ul>
        <li><strong>Direct User Input:</strong> When submitting forms on our registration portal or entering access keys.</li>
        <li><strong>OAuth2 API Integrations:</strong> Received from Discord Inc. when you authorize the FreeFireServer OAuth application.</li>
        <li><strong>Automated Network Connections:</strong> Transmitted automatically by your browser or game client application when communicating with our REST endpoints, reverse proxies, and matchmaker servers.</li>
      </ul>
    </section>

    <!-- Section 4 -->
    <section id="purpose-of-processing">
      <div class="section-header-wrap">
        <span class="section-num">04</span>
        <h2 class="section-heading">
          <span>Purposes &amp; Legal Bases for Processing</span>
          <a href="#purpose-of-processing" class="section-anchor-link" aria-label="Link to Section 4">#</a>
        </h2>
      </div>
      <p>
        We process your data strictly under the following legitimate purposes:
      </p>
      <ul>
        <li><strong>Providing Gameplay &amp; Matchmaking:</strong> Authenticating your player session, validating access permissions, pairing lobbies, and broadcasting player positions and game state across matches.</li>
        <li><strong>Account Security:</strong> Verifying credentials, managing token expiration, and preventing credential-stuffing attacks.</li>
        <li><strong>Anti-Cheat &amp; Fair Play Enforcement:</strong> Analyzing packet structures and match settlements to detect aimbot hooks, memory injection, speed hacks, and unauthorized protocol manipulations.</li>
        <li><strong>Network Defense &amp; Stability:</strong> Enforcing rate-limiting, mitigating distributed denial-of-service (DDoS) attacks, and resolving server crashes.</li>
      </ul>
    </section>

    <!-- Section 5 -->
    <section id="security-measures">
      <div class="section-header-wrap">
        <span class="section-num">05</span>
        <h2 class="section-heading">
          <span>Security Measures &amp; Cryptography</span>
          <a href="#security-measures" class="section-anchor-link" aria-label="Link to Section 5">#</a>
        </h2>
      </div>
      <p>
        We implement robust administrative, technical, and cryptographic controls to safeguard your data against unauthorized access, loss, or alteration:
      </p>
      <ul>
        <li><strong>Encryption in Transit:</strong> All web traffic and API communications are strictly encrypted using TLS 1.2 and TLS 1.3 with modern cipher suites.</li>
        <li><strong>Cryptographic Password Hashing:</strong> Passwords are transformed using industry-standard salted hashing algorithms (Bcrypt/Argon2). We never store raw passwords.</li>
        <li><strong>Token Security &amp; Replay Guard:</strong> Session tokens and pairing identifiers are digitally signed using HMAC-SHA256 secrets with short time-to-live (TTL) expiration windows and replay protection.</li>
        <li><strong>Database Isolation:</strong> Authentication tables are segregated within dedicated schemas and isolated database clusters with restricted network access.</li>
      </ul>
    </section>

    <!-- Section 6 -->
    <section id="data-retention">
      <div class="section-header-wrap">
        <span class="section-num">06</span>
        <h2 class="section-heading">
          <span>Data Retention &amp; Purging Schedule</span>
          <a href="#data-retention" class="section-anchor-link" aria-label="Link to Section 6">#</a>
        </h2>
      </div>
      <p>
        We do not retain information longer than necessary to fulfill the purposes outlined in this policy. Data lifecycle timelines are structured as follows:
      </p>

      <div class="table-container">
        <table class="legal-table">
          <thead>
            <tr>
              <th>Data Type</th>
              <th>Purpose</th>
              <th>Retention Period</th>
              <th>Purge Mechanism</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Account Profile (UID, Username, Discord ID)</strong></td>
              <td>Player authentication &amp; inventory</td>
              <td>Duration of active account existence</td>
              <td>Deleted upon verified user deletion request</td>
            </tr>
            <tr>
              <td><strong>Transient Pairing &amp; Verification Tokens</strong></td>
              <td>Account pairing &amp; key redemption</td>
              <td>10 to 15 minutes</td>
              <td>Automated Redis TTL expiration</td>
            </tr>
            <tr>
              <td><strong>Access Key Hashes</strong></td>
              <td>Session admission authorization</td>
              <td>Duration of key validity (typically 24 hours)</td>
              <td>Automatic invalidation and database rotation</td>
            </tr>
            <tr>
              <td><strong>Server Access &amp; Error Diagnostic Logs</strong></td>
              <td>DDoS mitigation &amp; crash debugging</td>
              <td>14 to 30 days</td>
              <td>Rolling log rotation and permanent deletion</td>
            </tr>
            <tr>
              <td><strong>Rate Limiting &amp; Anti-Abuse IP Hashes</strong></td>
              <td>Flood protection &amp; anti-bruteforce</td>
              <td>1 to 24 hours</td>
              <td>In-memory cache eviction</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Section 7 -->
    <section id="cookies-storage">
      <div class="section-header-wrap">
        <span class="section-num">07</span>
        <h2 class="section-heading">
          <span>Cookies &amp; Local Storage</span>
          <a href="#cookies-storage" class="section-anchor-link" aria-label="Link to Section 7">#</a>
        </h2>
      </div>
      <p>
        We use essential browser cookies and local storage tokens to preserve your login session, prevent cross-site request forgery (CSRF), and save your UI theme preferences.
      </p>
      <p>
        For an itemized breakdown of every cookie, its duration, provider, and category, please review our comprehensive <a href="${config.routes.cookies}">Cookie Policy</a>.
      </p>

      <!-- Cookie Preferences Callout -->
      <div class="pref-action-card">
        <div>
          <strong style="color: var(--text-main); font-size: 15px; font-family: 'Outfit', sans-serif;">Manage Cookie &amp; Privacy Preferences</strong>
          <p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">
            You can review, modify, or withdraw your cookie preferences at any time.
          </p>
        </div>
        <button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
          <span>Privacy Choices</span>
        </button>
      </div>
    </section>

    <!-- Section 8 -->
    <section id="third-party-services">
      <div class="section-header-wrap">
        <span class="section-num">08</span>
        <h2 class="section-heading">
          <span>Third-Party Services &amp; Infrastructure</span>
          <a href="#third-party-services" class="section-anchor-link" aria-label="Link to Section 8">#</a>
        </h2>
      </div>
      <p>
        To maintain performance, security, and authentication, we interface with a limited number of trusted service providers:
      </p>
      <ul>
        <li><strong>Discord Inc. (OAuth 2.0 Provider):</strong> Facilitates decentralized single sign-on authentication and community identity pairing. Subject to <a href="https://discord.com/privacy" target="_blank" rel="noopener noreferrer">Discord's Privacy Policy</a>.</li>
        <li><strong>Cloudflare Inc. (Security, DNS &amp; CDN):</strong> Provides DDoS mitigation, edge caching, web application firewall (WAF) filtering, and SSL termination. Subject to <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare's Privacy Policy</a>.</li>
        <li><strong>Agora.io (Optional In-Game Voice SDK):</strong> If real-time proximity voice chat is enabled during matches, audio stream packets are transmitted via encrypted Agora RTC channels.</li>
        <li><strong>Shortener / Key Route Verification Partners:</strong> Transient token validation during access key generation.</li>
      </ul>
      <p>
        We do not sell, rent, or lease player information to third-party data brokers, marketers, or advertisers under any circumstances.
      </p>
    </section>

    <!-- Section 9 -->
    <section id="international-transfers">
      <div class="section-header-wrap">
        <span class="section-num">09</span>
        <h2 class="section-heading">
          <span>International Data Transfers</span>
          <a href="#international-transfers" class="section-anchor-link" aria-label="Link to Section 9">#</a>
        </h2>
      </div>
      <p>
        FreeFireServer operates global game servers and content delivery nodes across multiple geographic regions to minimize latency for players worldwide. Your technical connection information may be processed on servers located outside your home country.
      </p>
      <p>
        Regardless of server location, all nodes operate under the unified encryption and retention standards detailed in this policy.
      </p>
    </section>

    <!-- Section 10 -->
    <section id="children-privacy">
      <div class="section-header-wrap">
        <span class="section-num">10</span>
        <h2 class="section-heading">
          <span>Children’s Privacy Protection</span>
          <a href="#children-privacy" class="section-anchor-link" aria-label="Link to Section 10">#</a>
        </h2>
      </div>
      <p>
        Protecting the privacy of young individuals is essential. FreeFireServer does not knowingly collect or solicit personal information from children under the age of 13.
      </p>
      <p>
        If we discover that an account has been registered by a user under the age of 13 without verifiable parental consent, we will promptly purge the account record and associated data from our servers. If you believe a child under 13 has provided data to us, please contact our team immediately at <code>${config.privacyEmail}</code>.
      </p>
    </section>

    <!-- Section 11 -->
    <section id="user-rights">
      <div class="section-header-wrap">
        <span class="section-num">11</span>
        <h2 class="section-heading">
          <span>Your Rights &amp; Data Deletion Requests</span>
          <a href="#user-rights" class="section-anchor-link" aria-label="Link to Section 11">#</a>
        </h2>
      </div>
      <p>
        Depending on your jurisdiction, you may have specific rights regarding your personal information, including:
      </p>
      <ul>
        <li><strong>Right to Access &amp; Portability:</strong> You may request a copy of the personal information associated with your player UID.</li>
        <li><strong>Right to Rectification:</strong> You may update your username or credentials through your profile settings.</li>
        <li><strong>Right to Erasure (Account Deletion):</strong> You may request the permanent deletion of your player account, Discord pairing metadata, and stored stats by contacting our support team.</li>
        <li><strong>Right to Withdraw Consent:</strong> You may withdraw your cookie preferences at any time via the Privacy Choices modal.</li>
      </ul>
      <p>
        To submit a formal data deletion or access request, send an email to <code>${config.privacyEmail}</code> with your registered username or player UID. Requests are verified and processed within 14 business days.
      </p>
    </section>

    <!-- Section 12 -->
    <section id="policy-changes">
      <div class="section-header-wrap">
        <span class="section-num">12</span>
        <h2 class="section-heading">
          <span>Changes to This Privacy Policy</span>
          <a href="#policy-changes" class="section-anchor-link" aria-label="Link to Section 12">#</a>
        </h2>
      </div>
      <p>
        We may update this Privacy Policy periodically to reflect technological adjustments, new server features, or regulatory standards. When changes occur, we will update the "Last Updated" timestamp at the top of this document.
      </p>
      <p>
        For substantial adjustments that alter how personal information is processed, we will provide clear notification through our web portal or community announcements.
      </p>
    </section>

    <!-- Section 13 -->
    <section id="contact-privacy">
      <div class="section-header-wrap">
        <span class="section-num">13</span>
        <h2 class="section-heading">
          <span>Privacy Contact Information</span>
          <a href="#contact-privacy" class="section-anchor-link" aria-label="Link to Section 13">#</a>
        </h2>
      </div>
      <p>
        If you have questions, concerns, or requests regarding this Privacy Policy or our data handling practices, please contact our privacy and data protection team:
      </p>
      <ul>
        <li><strong>Privacy Officer Email:</strong> <code>${config.privacyEmail}</code></li>
        <li><strong>General Support:</strong> <code>${config.supportEmail}</code></li>
        <li><strong>Community Discord:</strong> <a href="${config.discordUrl}" target="_blank" rel="noopener noreferrer">${config.discordUrl}</a></li>
      </ul>
    </section>
  `;

  return renderLegalLayout({
    activePage: 'privacy',
    title: 'Privacy Policy',
    subtitle: 'Learn how FreeFireServer collects, safeguards, and processes technical data, player credentials, and server connection telemetry.',
    pageDescription: 'Privacy Policy for the FreeFireServer (PROJECT EUXISS) platform detailing data minimization, security measures, retention, and user rights.',
    readingTime: '6 min read',
    toc,
    contentHtml,
    prevDoc: {
      title: 'Terms of Service',
      href: config.routes.terms,
    },
    nextDoc: {
      title: 'Cookie Policy',
      href: config.routes.cookies,
    },
  });
}

module.exports = renderPrivacy;
