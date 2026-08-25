'use strict';

const HTML = `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>PROJECT EUXISS — Terms of Service</title>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Albert+Sans:ital,wght@0,300..900;1,300..900&family=Outfit:wght@500;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">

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
    .container {
      position: relative; max-width: 780px; margin: 0 auto;
      padding: 48px 24px 64px;
    }
    .card {
      background: var(--bone);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 40px 34px;
      box-shadow: var(--shadow);
    }
    .logo-header {
      display: flex; align-items: center; gap: 10px; margin-bottom: 16px;
    }
    .brand-tag {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px; font-weight: 700; letter-spacing: 2px;
      text-transform: uppercase; color: var(--coral); margin: 0;
    }
    h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 28px; font-weight: 700; color: var(--ink);
      margin-bottom: 24px;
    }
    h2 {
      font-family: 'Outfit', sans-serif;
      font-size: 16px; font-weight: 700; color: var(--ink-soft);
      text-transform: uppercase; letter-spacing: 1px;
      margin-top: 28px; margin-bottom: 12px;
    }
    p {
      font-size: 14px; margin: 10px 0; color: var(--ink-mute);
    }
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
    .back {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-top: 32px;
      padding: 12px 24px;
      height: 44px;
      background: var(--btn-bg);
      border: 1px solid var(--btn-bg);
      border-radius: 999px;
      color: var(--btn-text);
      font-size: 13.5px;
      font-weight: 650;
      text-decoration: none;
      box-shadow: 0 0 0 1px var(--btn-bg), 3px 3px 0 var(--btn-hard-shadow), 0 12px 24px -12px rgba(0, 0, 0, 0.4);
      transition: transform 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
    }
    .back:hover {
      transform: translate(-2px, -2px);
      box-shadow: 0 0 0 1px var(--btn-bg), 5px 5px 0 var(--btn-hard-shadow), 0 16px 28px -12px rgba(0, 0, 0, 0.5);
      background: var(--btn-bg-hover);
      color: var(--btn-text);
      text-decoration: none;
    }
    .back:active {
      transform: translate(0, 0);
      box-shadow: 0 0 0 1px var(--btn-bg), 2px 2px 0 var(--btn-hard-shadow);
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="logo-header">
        <img src="https://cdn.11-eleven.xyz/assets/branding/logo.png" alt="Euxiss" width="28" height="28" style="object-fit:contain;border-radius:6px;">
        <div class="brand-tag">PROJECT EUXISS</div>
      </div>
      <h1>Terms of Service</h1>

      <div class="disclaimer">
        <p><strong>Notice:</strong> This is an <strong>independent community project</strong>. It is not affiliated with, endorsed by, or connected to <strong>Garena</strong>, <strong>Free Fire</strong>, or any of their subsidiaries. All trademarks referenced are the property of their respective owners.</p>
      </div>

      <h2>1. Acceptance</h2>
      <p>By using this service you agree to these terms. If you do not agree, do not use the service.</p>

      <h2>2. Nature of the service</h2>
      <p>The service is provided as-is for educational and community purposes. Availability, features, and data are not guaranteed and may change at any time.</p>

      <h2>3. Discord authentication</h2>
      <p>Sign-in relies on Discord OAuth. By signing in you allow this service to store your Discord user id, handle, and email so an account can be provisioned and looked up on subsequent logins.</p>

      <h2>4. Prohibited use</h2>
      <p>Do not attempt to bypass authentication, abuse the service, or use it for any illegal purpose.</p>

      <h2>5. Limitation of liability</h2>
      <p>The service is provided without warranty. The operators are not liable for any damages arising from the use or inability to use the service.</p>

      <h2>6. Changes</h2>
      <p>These terms may change without notice. Continued use of the service after changes constitutes acceptance of the revised terms.</p>

      <a class="back" href="/login">← Return to Login Portal</a>
    </div>
  </div>
</body>
</html>`;

module.exports = function renderTerms() {
  return HTML;
};
