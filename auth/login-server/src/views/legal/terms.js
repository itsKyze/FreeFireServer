'use strict';

const HTML = `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>Terms of Service | PROJECT EUXISS</title>
  <meta name="description" content="Official Terms of Service and Rules for Project EUXISS Free Fire Private Server.">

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
      --danger: #ef4444;
      --danger-bg: rgba(239, 68, 68, 0.08);
      --danger-border: rgba(239, 68, 68, 0.25);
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
        --danger: #f87171;
        --danger-bg: rgba(248, 113, 113, 0.1);
        --danger-border: rgba(248, 113, 113, 0.25);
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
      background: var(--danger-bg);
      border: 1px solid var(--danger-border);
      border-radius: 10px;
      padding: 14px 18px;
      margin-bottom: 24px;
    }
    .disclaimer p {
      color: var(--danger);
      margin: 0;
      font-size: 13px;
    }
    .disclaimer strong {
      color: var(--danger);
      font-weight: 700;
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
      <a href="/privacy">Privacy</a>
      <a href="/terms" class="active">Terms</a>
    </nav>
  </header>

  <main class="container">
    <div class="card">
      <div class="brand-tag">PROJECT EUXISS LEGAL</div>
      <h1>Terms of Service</h1>
      <div class="last-updated">Last updated: August 25, 2026</div>

      <div class="disclaimer">
        <p><strong>Notice:</strong> Project EUXISS is an <strong>independent community project</strong>. It is not affiliated with, endorsed by, or connected to <strong>Garena</strong>, <strong>Free Fire</strong>, or any of their subsidiaries. All trademarks referenced are the property of their respective owners.</p>
      </div>

      <h2>1. Acceptance of Terms</h2>
      <p>By registering an account, connecting via Discord, downloading game clients, or playing on Project EUXISS servers, you agree to comply with and be bound by these Terms of Service.</p>

      <h2>2. Use of the Service</h2>
      <p>The service is provided strictly for educational and community multiplayer enjoyment. You agree to access the network only through official or designated client builds.</p>

      <h2>3. Accounts & Authentication</h2>
      <p>You are responsible for maintaining the confidentiality of your account credentials, activation keys, and Discord OAuth tokens. Multiple registrations using automated bots are strictly prohibited.</p>

      <h2>4. User Responsibilities & Fair Play</h2>
      <p>Every player is expected to maintain sportsmanlike conduct. Exploiting bugs, memory injections, or disrupting matchmaker queues degrades the experience for everyone and results in immediate suspension.</p>

      <h2>5. Prohibited Activities</h2>
      <p>You may not engage in any of the following:</p>
      <ul>
        <li>Reverse-engineering server APIs to execute denial-of-service (DDoS) attacks.</li>
        <li>Distributing unauthorized hacks, modified game binaries with malicious payloads, or aimbots.</li>
        <li>Attempting to bypass access key validation or spoof player session tokens.</li>
        <li>Harassing, threatening, or impersonating server administrators or other community members.</li>
      </ul>

      <h2>6. Intellectual Property & Community Project Notice</h2>
      <p>Free Fire and related trademarks, assets, and game lore belong to their respective owners (Garena). Project EUXISS provides server emulation code created by community enthusiasts.</p>

      <h2>7. Service Availability</h2>
      <p>We strive for maximum uptime, but maintenance windows, network updates, and patch migrations may occur without prior notice.</p>

      <h2>8. Disclaimer of Warranties</h2>
      <p>The service is provided on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind, whether express or implied.</p>

      <h2>9. Limitation of Liability</h2>
      <p>Under no circumstances shall the Project EUXISS operators or contributors be liable for any indirect, incidental, or consequential damages resulting from your use of the server.</p>

      <h2>10. Changes to These Terms</h2>
      <p>We reserve the right to revise these Terms at any time. Continued use of the server after modifications constitutes acceptance of the updated terms.</p>

      <h2>11. Contact</h2>
      <p>For questions or support regarding these Terms, contact our staff on Discord or email <code>support@11-eleven.xyz</code>.</p>

      <div class="footer-bar">
        <div class="footer-links">
          <a href="/privacy">Privacy Policy</a>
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

module.exports = function renderTerms() {
  return HTML;
};
