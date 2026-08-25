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
  <link rel="stylesheet" href="/static/cookie-consent.css">

  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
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
    .header-nav {
      position: sticky; top: 0; z-index: 100;
      background: var(--paper); border-bottom: 1px solid var(--line);
      padding: 14px 24px; display: flex; align-items: center; justify-content: space-between;
      backdrop-filter: blur(12px);
    }
    .nav-brand {
      display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink);
    }
    .nav-brand span { font-family: 'Space Grotesk', sans-serif; font-size: 13px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; }
    .nav-links { display: flex; align-items: center; gap: 18px; }
    .nav-links a { color: var(--ink-mute); text-decoration: none; font-size: 13.5px; font-weight: 600; transition: color 0.15s ease; }
    .nav-links a:hover, .nav-links a.active { color: var(--coral); }
    .container {
      position: relative; max-width: 820px; margin: 0 auto;
      padding: 40px 24px 80px;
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
    .pref-callout p { margin: 0; font-size: 13.5px; }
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
  <header class="header-nav">
    <a class="nav-brand" href="/">
      <img src="https://cdn.11-eleven.xyz/assets/branding/logo.png" alt="EUXISS" width="26" height="26" style="border-radius:6px;">
      <span>EUXISS <strong style="color:var(--coral);">SERVER</strong></span>
    </a>
    <nav class="nav-links">
      <a href="/login">Login</a>
      <a href="/register">Register</a>
      <a href="/keys">Keys</a>
      <a href="/download">Download</a>
      <a href="/privacy" class="active">Privacy</a>
      <a href="/terms">Terms</a>
    </nav>
  </header>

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
      <p>We use cookies and browser local storage strictly according to your selected preferences:</p>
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

      <div class="footer-bar">
        <div class="footer-links">
          <a href="/terms">Terms of Service</a>
          <span style="opacity:0.4;">•</span>
          <a href="javascript:void(0)" onclick="window.CookieConsent && window.CookieConsent.openPreferences()">Privacy Choices</a>
        </div>
        <a class="back-btn" href="/login">← Return to Login</a>
      </div>
    </div>
  </main>

  <script src="/static/cookie-consent.js"></script>
</body>
</html>`;

module.exports = function renderPrivacy() {
  return HTML;
};
