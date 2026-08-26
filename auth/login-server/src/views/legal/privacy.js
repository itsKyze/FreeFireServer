'use strict';

const HTML = `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>Privacy Policy | PROJECT EUXISS</title>
  <meta name="description" content="Official Privacy Policy and Cookie Practices for Project EUXISS Free Fire Private Server.">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Albert+Sans:ital,wght@0,300..900;1,300..900&family=Outfit:wght@500;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/static/site-prefs.css">

  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      color-scheme: light dark;
      --paper: #fafafa;
      --paper-warm: #f5f5f5;
      --paper-dark: #f0f0f0;
      --ink: #262626;
      --ink-soft: #434343;
      --ink-mute: #595959;
      --ink-faint: #8c8c8c;
      --coral: #00f8b9;
      --coral-soft: #4effcb;
      --bone: #ffffff;
      --line: #d9d9d9;
      --topbar-h: 68px;
      --topbar-bg: rgba(250, 250, 250, 0.88);
      --mobile-nav-bg: rgba(250, 250, 250, 0.98);
      --hover-tint: rgba(38, 38, 38, 0.04);
      --btn-contrast: #ffffff;
      --info-bg: rgba(0, 248, 185, 0.08);
      --info-border: rgba(0, 248, 185, 0.25);
      --btn-bg: #262626;
      --btn-bg-hover: #434343;
      --btn-text: #ffffff;
      --btn-hard-shadow: #00f8b9;
      --shadow: 0 30px 60px -30px rgba(38, 38, 38, 0.16);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --paper: #0a0a0a;
        --paper-warm: #0d0d0d;
        --paper-dark: #111111;
        --ink: #f2f5f7;
        --ink-soft: #c3ccd4;
        --ink-mute: #8b96a0;
        --ink-faint: #7d8892;
        --coral: #00f8b9;
        --coral-soft: #4effcb;
        --bone: #111111;
        --line: #222222;
        --topbar-bg: rgba(10, 10, 10, 0.88);
        --mobile-nav-bg: rgba(10, 10, 10, 0.98);
        --hover-tint: rgba(255, 255, 255, 0.05);
        --btn-contrast: #0a0a0a;
        --info-bg: rgba(0, 248, 185, 0.08);
        --info-border: rgba(0, 248, 185, 0.25);
        --btn-bg: #f2f5f7;
        --btn-bg-hover: #ffffff;
        --btn-text: #0a0a0a;
        --btn-hard-shadow: #00f8b9;
        --shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.7);
      }
    }
    html, body {
      min-height: 100%;
      background: var(--paper);
      color: var(--ink-mute);
      font-family: 'Albert Sans', -apple-system, system-ui, sans-serif;
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
    }

    /* ── Ambient Glow Background ── */
    .bg-glow {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background:
        radial-gradient(
          ellipse 70% 55% at 50% -5%,
          rgba(0, 248, 185, 0.12) 0%,
          transparent 70%
        ),
        radial-gradient(
          ellipse 45% 35% at 85% 95%,
          rgba(0, 248, 185, 0.08) 0%,
          transparent 60%
        ),
        radial-gradient(
          ellipse 30% 25% at 10% 80%,
          rgba(0, 248, 185, 0.06) 0%,
          transparent 60%
        );
    }

    /* ── Topbar ── */
    .topbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 200;
      height: var(--topbar-h);
      background: var(--topbar-bg);
      border-bottom: 1px solid var(--line);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 28px;
    }

    .topbar-brand {
      display: flex;
      align-items: center;
      gap: 11px;
      text-decoration: none;
    }

    .topbar-logo {
      height: 36px;
      width: 36px;
      object-fit: contain;
      border-radius: 8px;
    }

    .topbar-name {
      font-family: 'Albert Sans', sans-serif;
      font-size: 13px;
      font-weight: 800;
      color: var(--ink);
      letter-spacing: 2.5px;
      text-transform: uppercase;
    }

    .topbar-name em {
      color: var(--coral, #00f8b9);
      font-style: normal;
      font-weight: 700;
    }

    .topbar-nav {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 7px 14px;
      border-radius: 999px;
      border: 1px solid transparent;
      color: var(--ink-faint);
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      letter-spacing: 0.5px;
      transition: all 0.2s ease;
    }

    .nav-link:hover {
      color: var(--ink);
      border-color: var(--line);
      background: var(--hover-tint);
    }

    .nav-link.active {
      color: var(--coral);
      border-color: rgba(0, 248, 185, 0.3);
      background: var(--info-bg);
    }

    .nav-link.accent {
      background: var(--ink);
      color: var(--btn-contrast);
      border-color: transparent;
      box-shadow: 0 0 0 1px var(--ink), 3px 3px 0 var(--coral);
    }

    .nav-link.accent:hover {
      transform: translate(-1px, -1px);
      box-shadow: 0 0 0 1px var(--ink), 4px 4px 0 var(--coral);
      background: var(--ink-soft);
    }

    .nav-link svg {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
    }

    .hamburger {
      display: none;
      background: none;
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 7px;
      color: var(--ink-faint);
      cursor: pointer;
      transition: all 0.2s;
    }

    .hamburger:hover {
      color: var(--ink);
      border-color: var(--coral);
    }

    .hamburger svg {
      width: 18px;
      height: 18px;
      display: block;
    }

    .mobile-nav {
      display: none;
      position: fixed;
      top: var(--topbar-h);
      left: 0;
      right: 0;
      background: var(--mobile-nav-bg);
      border-bottom: 1px solid var(--line);
      padding: 16px 24px;
      flex-direction: column;
      gap: 12px;
      z-index: 199;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }

    .mobile-nav.open {
      display: flex;
    }

    .mobile-nav a {
      color: var(--ink);
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
      padding: 8px 0;
      border-bottom: 1px solid var(--line);
    }

    @media (max-width: 768px) {
      .topbar-nav { display: none; }
      .hamburger { display: block; }
    }

    .container {
      position: relative; max-width: 820px; margin: 0 auto;
      padding: calc(var(--topbar-h) + 40px) 24px 80px;
    }
    .card {
      background: var(--bone);
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 44px 38px;
      box-shadow: var(--shadow);
    }
    .last-updated {
      font-size: 12.5px; color: var(--ink-faint); margin-bottom: 24px; font-weight: 500;
    }
    .brand-tag {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px; font-weight: 700; letter-spacing: 2px;
      text-transform: uppercase; color: var(--coral); margin: 0 0 8px;
    }
    h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 32px; font-weight: 700; color: var(--ink);
      margin-bottom: 8px; letter-spacing: -0.5px;
    }
    h2 {
      font-family: 'Outfit', sans-serif;
      font-size: 17px; font-weight: 700; color: var(--ink);
      text-transform: uppercase; letter-spacing: 0.8px;
      margin-top: 32px; margin-bottom: 12px;
      border-bottom: 1px solid var(--line); padding-bottom: 6px;
    }
    p, li {
      font-size: 14px; margin: 10px 0; color: var(--ink-mute); line-height: 1.65;
    }
    ul { padding-left: 24px; }
    li { margin-bottom: 6px; }
    .disclaimer {
      background: var(--info-bg);
      border: 1px solid var(--info-border);
      border-radius: 10px;
      padding: 14px 18px;
      margin-bottom: 24px;
    }
    .disclaimer p {
      color: var(--coral);
      margin: 0;
      font-size: 13px;
      font-weight: 600;
    }
    a {
      color: var(--coral);
      text-decoration: none;
      transition: all 0.2s ease;
    }
    a:hover {
      color: var(--coral-soft);
      text-decoration: underline;
    }
    .pref-callout {
      background: var(--paper-warm);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 20px 24px;
      margin: 20px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    code {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 12.5px;
      padding: 2px 6px;
      border-radius: 6px;
      background: var(--paper-warm);
      color: var(--ink);
      border: 1px solid var(--line);
    }
    .site-footer {
      background: var(--paper-warm);
      border-top: 1px solid var(--line);
      padding: 60px 0 40px;
      margin-top: 0;
      color: var(--ink-soft);
      transition: background 0.2s ease, border-color 0.2s ease;
    }
    .site-footer-inner {
      max-width: 900px;
      margin: 0 auto;
      padding: 0 24px;
    }
    .site-footer-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 32px;
    }
    .site-footer-brand-title {
      font-weight: 800;
      font-size: 13px;
      letter-spacing: 0.18em;
      color: var(--ink);
    }
    .site-footer-brand-title span {
      color: var(--coral);
    }
    .site-footer-brand-desc {
      font-size: 12px;
      color: var(--ink-mute);
      line-height: 1.7;
      margin-top: 8px;
    }
    .site-footer-col h5 {
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--ink);
      margin-bottom: 12px;
    }
    .site-footer-links {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .site-footer-links a {
      font-size: 13px;
      color: var(--ink-mute);
      text-decoration: none;
      transition: color 0.16s ease;
    }
    .site-footer-links a:hover {
      color: var(--coral);
      text-decoration: none;
    }
    .site-footer-bottom {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid var(--line);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .site-footer-bottom p {
      font-size: 11.5px;
      color: var(--ink-faint);
      margin: 0;
    }
    .site-footer-bottom a {
      font-size: 12px;
      color: var(--coral);
      text-decoration: none;
      font-weight: 600;
    }
    .site-footer-bottom a:hover {
      text-decoration: underline;
    }
    .footer-bar {
      margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--line);
      display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px;
    }
    .footer-links { display: flex; gap: 14px; font-size: 13px; }
    .back-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 22px;
      height: 42px;
      background: var(--btn-bg);
      border: 1px solid var(--btn-bg);
      border-radius: 999px;
      color: var(--btn-text);
      font-size: 13.5px;
      font-weight: 650;
      text-decoration: none;
      box-shadow: 0 0 0 1px var(--btn-bg), 3px 3px 0 var(--btn-hard-shadow);
      transition: transform 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
      cursor: pointer;
    }
    .back-btn:hover {
      transform: translate(-2px, -2px);
      box-shadow: 0 0 0 1px var(--btn-bg), 5px 5px 0 var(--btn-hard-shadow);
      background: var(--btn-bg-hover);
      color: var(--btn-text);
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="bg-glow" aria-hidden="true"></div>
  <header class="topbar" role="banner">
    <a href="https://euxiss.11-eleven.xyz" class="topbar-brand" aria-label="EUXISS SERVER">
      <img src="https://cdn.11-eleven.xyz/assets/branding/logo.png" alt="euxiss" class="topbar-logo" />
      <span class="topbar-name">euxiss <em>SERVER</em></span>
    </a>

    <nav class="topbar-nav" aria-label="Primary navigation">
      <a href="https://euxiss.11-eleven.xyz" class="nav-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
        <span>Home</span>
      </a>
      <a href="https://auth.11-eleven.xyz/keys" class="nav-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
        </svg>
        <span>Keys</span>
      </a>
      <a href="https://download.11-eleven.xyz" class="nav-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>Download</span>
      </a>
      <a href="https://auth.11-eleven.xyz/login" class="nav-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
          <polyline points="10 17 15 12 10 7" />
          <line x1="15" y1="12" x2="3" y2="12" />
        </svg>
        <span>Sign In</span>
      </a>
      <a href="https://auth.11-eleven.xyz/register" class="nav-link accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="8.5" cy="7" r="4" />
          <line x1="20" y1="8" x2="20" y2="14" />
          <line x1="23" y1="11" x2="17" y2="11" />
        </svg>
        <span>Register</span>
      </a>
      <a href="/privacy" class="nav-link active">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
        <span>Privacy</span>
      </a>
      <a href="/terms" class="nav-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
        </svg>
        <span>Terms</span>
      </a>
      <a href="/privacy/cookies" class="nav-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="9"/>
          <circle cx="9" cy="10" r="0.8" fill="currentColor" stroke="none"/>
          <circle cx="14" cy="9" r="0.8" fill="currentColor" stroke="none"/>
          <circle cx="13" cy="14" r="0.8" fill="currentColor" stroke="none"/>
        </svg>
        <span>Cookies</span>
      </a>
    </nav>

    <button class="hamburger" id="menuBtn" aria-label="Toggle navigation" onclick="document.getElementById('mobileNav').classList.toggle('open')">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
      </svg>
    </button>
  </header>

  <nav class="mobile-nav" id="mobileNav" aria-label="Mobile navigation">
    <a href="https://euxiss.11-eleven.xyz">Home</a>
    <a href="https://auth.11-eleven.xyz/keys">Keys</a>
    <a href="https://download.11-eleven.xyz">Download APK</a>
    <a href="https://auth.11-eleven.xyz/login">Sign In</a>
    <a href="https://auth.11-eleven.xyz/register">Register</a>
    <a href="/privacy">Privacy Policy</a>
    <a href="/terms">Terms of Service</a>
    <a href="/privacy/cookies">Cookie Policy</a>
  </nav>

  <main class="container">
    <div class="card">
      <div class="brand-tag">PROJECT EUXISS LEGAL</div>
      <h1>Privacy Policy</h1>
      <div class="last-updated">Last updated: August 25, 2026</div>

      <div class="disclaimer">
        <p>Project EUXISS is an independent, non-commercial community project not affiliated with Garena or Free Fire.</p>
      </div>

      <h2>1. Introduction</h2>
      <p>This Privacy Policy explains how Project EUXISS collects, uses, protects, and discloses information when you use our authentication portal, access keys portal, client download services, and game network.</p>

      <h2>2. Information We Collect</h2>
      <p>We only collect the minimal technical data required to securely operate the network and prevent abuse:</p>
      <ul>
        <li><strong>Account Identifiers:</strong> Your in-game player ID (UID), public nickname, and encrypted authentication token.</li>
        <li><strong>Discord OAuth Data:</strong> Discord user ID, username, and verified email address if authorized via Discord OAuth.</li>
        <li><strong>Technical & Network Data:</strong> Client IP address, request timestamps, client version string, and error diagnostics.</li>
        <li><strong>Access Keys:</strong> Generated key hashes and activation redemption status.</li>
      </ul>

      <h2>3. Cookies & Local Storage</h2>
      <p>We use cookies and browser local storage strictly according to your selected preferences. See our <a href="/privacy/cookies">Cookie Policy</a> for the full breakdown of cookie categories, purposes, and durations.</p>
      <ul>
        <li><strong>Necessary Cookies:</strong> Essential for user authentication, security sessions, and anti-abuse verification. Always enabled.</li>
        <li><strong>Analytics Cookies:</strong> Optional cookies used to measure aggregated website traffic and server response times. Disabled by default.</li>
        <li><strong>Marketing Cookies:</strong> Optional cookies used for community campaign measurement. Disabled by default.</li>
      </ul>

      <div class="pref-callout">
        <div>
          <strong style="color:var(--ink);">Manage Your Cookie Preferences</strong>
          <p>You can review or change your cookie choices at any time.</p>
        </div>
        <button class="back-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()">Preferences</button>
      </div>

      <h2>4. How We Use Information</h2>
      <p>We use your information exclusively to:</p>
      <ul>
        <li>Authenticate your account and route your player session to the matchmaker.</li>
        <li>Deliver security verification codes, password resets, and account notices.</li>
        <li>Prevent cheating, automated bot spam, and denial-of-service attacks.</li>
        <li>We never sell, rent, or trade your personal data to any third party.</li>
      </ul>

      <h2>5. Analytics & Diagnostics</h2>
      <p>Diagnostic logs are kept strictly for troubleshooting server performance and latency bottlenecks. No profiling or cross-site tracking is conducted.</p>

      <h2>6. Security Measures</h2>
      <p>All traffic between the client and server is encrypted using industry-standard TLS protocols. Passwords and sensitive tokens are cryptographically salted and hashed before persistence.</p>

      <h2>7. Data Retention</h2>
      <p>Account records remain active as long as your account exists. Temporary pairing tokens and verification codes expire automatically within 10–15 minutes.</p>

      <h2>8. Your Choices & Rights</h2>
      <p>You may request deletion of your account record or update your privacy preferences at any time by contacting the server administration.</p>

      <h2>9. Contact</h2>
      <p>For privacy inquiries, reach out through our official Discord server or contact support at <code>support@11-eleven.xyz</code>.</p>

      <div style="margin-top:48px;"></div>
    </div>
  </main>

  <footer class="site-footer">
    <div class="site-footer-inner">
      <div class="site-footer-grid">

        <div>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
            <img src="/assets/branding/logo.png" alt="EUXISS" style="height:28px;width:auto;" />
            <span class="site-footer-brand-title">EUXISS <span>SERVER</span></span>
          </div>
          <p class="site-footer-brand-desc">Official portal for the EUXISS Free Fire private server.</p>
        </div>

        <div class="site-footer-col">
          <h5>Portals</h5>
          <ul class="site-footer-links">
            <li><a href="https://euxiss.11-eleven.xyz" target="_blank" rel="noopener">Home</a></li>
            <li><a href="https://download.11-eleven.xyz">Download APK</a></li>
            <li><a href="https://auth.11-eleven.xyz/keys">Access Keys</a></li>
            <li><a href="https://auth.11-eleven.xyz/login">Sign In</a></li>
            <li><a href="https://auth.11-eleven.xyz/register">Register</a></li>
          </ul>
        </div>

        <div class="site-footer-col">
          <h5>Community</h5>
          <ul class="site-footer-links">
            <li><a href="https://discord.gg/sxV9EzhMse" target="_blank" rel="noopener">Discord</a></li>
            <li><a href="https://euxiss.11-eleven.xyz/#faq">FAQ &amp; Help</a></li>
          </ul>
        </div>

        <div class="site-footer-col">
          <h5>Legal</h5>
          <ul class="site-footer-links">
            <li><a href="/privacy">Privacy Policy</a></li>
            <li><a href="/terms">Terms of Service</a></li>
            <li><a href="/privacy/cookies">Cookie Policy</a></li>
            <li><a href="javascript:void(0)" onclick="window.CookieConsent && window.CookieConsent.openPreferences()" style="cursor:pointer;">Privacy Choices</a></li>
          </ul>
        </div>

      </div>
      <div class="site-footer-bottom">
        <p>Independent community project — not affiliated with Garena or Free Fire.</p>
        <a href="/login">← Return to Login</a>
      </div>
    </div>
  </footer>

  <script src="/static/site-prefs.js"></script>
</body>
</html>`;

module.exports = function renderPrivacy() {
  return HTML;
};
