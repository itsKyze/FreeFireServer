'use strict';

const HTML = `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>PROJECT EUXISS — Privacy Policy</title>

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
    p, li {
      font-size: 14px; margin: 10px 0; color: var(--ink-mute);
    }
    ul { padding-left: 24px; }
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
      <h1>Privacy Policy</h1>

      <div class="disclaimer">
        <p>This is an independent community project. It is not affiliated with Garena or Free Fire.</p>
      </div>

      <h2>What we collect</h2>
      <p>When you sign in with Discord we receive and store:</p>
      <ul>
        <li>Your Discord user ID.</li>
        <li>Your Discord username (handle).</li>
        <li>Your Discord email address, if you have granted the email scope.</li>
        <li>The IP address that initiated the sign-in.</li>
        <li>Timestamps for account creation and each sign-in.</li>
      </ul>

      <h2>How we use it</h2>
      <p>Your data is used to identify your account, to authenticate you when you return, and to protect the service from abuse. We do not sell, share, or trade your data with third parties.</p>

      <h2>Discord tokens</h2>
      <p>The service does not persist Discord access tokens. Discord tokens are used once during sign-in to fetch your profile and are then discarded.</p>

      <h2>Cookies</h2>
      <p>The sign-in flow does not set any authentication cookies. The game client uses a bearer token returned in the redirect fragment.</p>

      <h2>Retention</h2>
      <p>Account records are retained for as long as your account exists. Contact the operator to request deletion.</p>

      <h2>Contact</h2>
      <p>For privacy questions, contact the service operator.</p>

      <a class="back" href="/login">← Return to Login Portal</a>
    </div>
  </div>
</body>
</html>`;

module.exports = function renderPrivacy() {
  return HTML;
};
