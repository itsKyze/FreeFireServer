'use strict';

const { escapeHtml } = require('./_util');

module.exports = function renderErrorPage({ title, message }) {
  const safeTitle = escapeHtml(title || 'Authentication Error');
  const safeMessage = escapeHtml(message || 'An error occurred during authentication.');
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>PROJECT EUXISS — ${safeTitle}</title>

  <link rel="icon" type="image/png" href="/assets/branding/logo.png">
  <link rel="apple-touch-icon" href="/assets/branding/logo.png">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Albert+Sans:ital,wght@0,300..900;1,300..900&family=Outfit:wght@500;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">

  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      color-scheme: dark;
      --paper: #000000;
      --paper-warm: #080808;
      --paper-dark: #000000;
      --ink: #f2f5f7;
      --ink-soft: #c3ccd4;
      --ink-mute: #8b96a0;
      --ink-faint: #7d8892;
      --coral: #00f8b9;
      --coral-soft: #4effcb;
      --bone: #0d0d0d;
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
    @media (prefers-color-scheme: dark) {
      :root {
        --paper: #000000;
        --paper-warm: #080808;
        --paper-dark: #000000;
        --ink: #f2f5f7;
        --ink-soft: #c3ccd4;
        --ink-mute: #8b96a0;
        --ink-faint: #7d8892;
        --coral: #00f8b9;
        --coral-soft: #4effcb;
        --bone: #0d0d0d;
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
      color: var(--ink);
      font-family: 'Albert Sans', -apple-system, system-ui, sans-serif;
      overflow-x: hidden;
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
    .page-wrap {
      position: relative; z-index: 10; min-height: 100vh;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 40px 20px;
    }
    .card {
      position: relative; width: 100%; max-width: 440px;
      background: var(--bone);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 40px 32px;
      box-shadow: var(--shadow);
      text-align: center;
    }
    .icon-box {
      width: 68px; height: 68px; border-radius: 12px;
      background: var(--danger-bg); border: 1px solid var(--danger-border);
      color: var(--danger); font-size: 32px; font-weight: 700;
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
      color: var(--ink); margin-bottom: 8px;
    }
    .desc {
      font-size: 14px; line-height: 1.65; color: var(--ink-mute); margin-bottom: 28px;
    }
    .btn-return {
      position: relative;
      width: 100%;
      height: 48px;
      margin-top: 8px;
      background: var(--btn-bg);
      border: 1px solid var(--btn-bg);
      border-radius: 999px;
      color: var(--btn-text);
      font-family: inherit;
      font-size: 14.5px;
      font-weight: 650;
      letter-spacing: -0.005em;
      text-decoration: none;
      cursor: pointer;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: transform 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
      box-shadow: 0 0 0 1px var(--btn-bg), 4px 4px 0 var(--btn-hard-shadow), 0 18px 30px -19px rgba(0, 0, 0, 0.4);
    }
    .btn-return:hover {
      transform: translate(-2px, -2px);
      box-shadow: 0 0 0 1px var(--btn-bg), 6px 6px 0 var(--btn-hard-shadow), 0 20px 32px -18px rgba(0, 0, 0, 0.5);
      background: var(--btn-bg-hover);
    }
    .btn-return:active {
      transform: translate(0, 0);
      box-shadow: 0 0 0 1px var(--btn-bg), 2px 2px 0 var(--btn-hard-shadow);
    }
    .hint {
      margin-top: 22px; color: var(--ink-faint); font-size: 12px; line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="bg-glow" aria-hidden="true"></div>
  <div class="page-wrap">
    <div class="card">
      <div class="icon-box">!</div>
      <div class="brand-tag">PROJECT EUXISS</div>
      <h1 class="title">${safeTitle}</h1>
      <p class="desc">${safeMessage}</p>
      <a class="btn-return" href="/login">Return to Login</a>
      <div class="hint">You can safely close this window or return to the game portal.</div>
    </div>
  </div>
</body>
</html>`;
};
