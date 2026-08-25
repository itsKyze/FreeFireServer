'use strict';

const { escapeHtml } = require('./_util');

module.exports = function renderLoginPage({ discordAuthorizeUrl, pairId }) {
  const href = escapeHtml(discordAuthorizeUrl);
  const pair = escapeHtml(pairId);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>EUXISS SERVER — Access Portal</title>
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
      --line-soft: #f0f0f0;
      --shadow: 0 30px 60px -30px rgba(38, 38, 38, 0.16);
      --success: #22c55e;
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
        --line-soft: #181818;
        --shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.7);
        --success: #22c55e;
      }
    }
    html, body {
      min-height: 100%;
      background: var(--paper);
      color: var(--ink);
      font-family: 'Albert Sans', -apple-system, system-ui, sans-serif;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }
    .page-wrap {
      position: relative; z-index: 10; min-height: 100vh;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 40px 20px;
    }
    .card {
      width: 100%; max-width: 440px;
      background: var(--bone);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 40px 32px;
      box-shadow: var(--shadow);
      text-align: center;
    }
    .logo-box {
      width: 68px; height: 68px; border-radius: 12px;
      background: var(--paper-dark);
      border: 1px solid var(--line);
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 16px;
    }
    .brand-tag {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px; font-weight: 700; letter-spacing: 2px;
      text-transform: uppercase; color: var(--coral); margin-bottom: 8px;
    }
    .title {
      font-family: 'Outfit', sans-serif;
      font-size: 28px; font-weight: 700; letter-spacing: -0.5px;
      color: var(--ink); margin-bottom: 4px;
    }
    .sub {
      font-size: 14px; color: var(--ink-mute); margin-bottom: 20px;
    }
    .badge {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(34, 197, 94, 0.08); border: 1px solid rgba(34, 197, 94, 0.3);
      color: var(--success); padding: 6px 14px; border-radius: 999px;
      font-size: 12px; font-weight: 500; margin-bottom: 24px;
    }
    .pulse-dot {
      width: 7px; height: 7px; border-radius: 50%; background: var(--success);
      box-shadow: 0 0 8px var(--success);
    }
    .desc {
      font-size: 14px; line-height: 1.65; color: var(--ink-mute); margin-bottom: 24px;
    }
    .btn-discord {
      display: flex; align-items: center; justify-content: center; gap: 12px;
      width: 100%; height: 52px;
      background: linear-gradient(135deg, #5865f2 0%, #4752c4 100%);
      border: none; border-radius: 10px;
      color: #fff; font-size: 15px; font-weight: 600; text-decoration: none;
      box-shadow: 0 10px 24px rgba(88, 101, 242, 0.28);
      transition: all 0.25s ease;
      cursor: pointer;
    }
    .btn-discord:hover {
      transform: translateY(-2px); filter: brightness(1.08);
      box-shadow: 0 14px 30px rgba(88, 101, 242, 0.38);
    }
    .waiting {
      margin-top: 18px; display: flex; align-items: center; justify-content: center;
      gap: 10px; color: var(--ink-mute); font-size: 13px;
    }
    #spinner {
      width: 14px; height: 14px; border-radius: 50%;
      border: 2px solid var(--line); border-top-color: var(--coral);
      animation: spin 0.9s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .status.error { color: #ef4444; }
    .privacy {
      font-size: 12px; line-height: 1.6; color: var(--ink-faint); margin-top: 20px;
    }
    .disc {
      text-align: center; margin-top: 24px; font-size: 12px; color: var(--ink-faint);
      max-width: 420px;
    }
    .disc strong { color: var(--ink-mute); }
  </style>
</head>
<body data-pair-id="${pair}">
  <div class="page-wrap">
    <div class="card">
      <div class="logo-box">
        <img src="https://cdn.11-eleven.xyz/assets/branding/logo.png" alt="Project Euxiss" width="46" height="46" style="object-fit:contain;border-radius:8px;">
      </div>

      <div class="brand-tag">PROJECT EUXISS</div>
      <h1 class="title">Access Portal</h1>
      <p class="sub">Free Fire 2022 · Private Server</p>

      <div class="badge">
        <span class="pulse-dot"></span>
        <span>597 of 600 slots available</span>
      </div>

      <p class="desc">
        Link your Discord account to authenticate and access the private game server.
      </p>

      <a class="btn-discord" href="${href}">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
        </svg>
        Continue with Discord
      </a>

      <div class="waiting">
        <div id="spinner"></div>
        <div id="status" class="status">Waiting for login&hellip;</div>
      </div>

      <p class="privacy">
        We only read your username and whether your email is verified. We cannot see your messages or post on your behalf.
      </p>
    </div>

    <p class="disc">
      This is an independent community project. Not affiliated with <strong>Garena</strong> or <strong>Free Fire</strong>.
    </p>
  </div>

  <script src="/static/dialog.js"></script>
</body>
</html>`;
};
