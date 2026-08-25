'use strict';

// Restyled 503 error page matching EUXISS light design system
const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>SERVICE UNAVAILABLE</title>
  <link rel="icon" type="image/png" href="/assets/branding/logo.png">
  <link rel="apple-touch-icon" href="/assets/branding/logo.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Albert+Sans:ital,wght@0,300..900;1,300..900&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      color-scheme: dark;
      --paper: #000000;
      --paper-warm: #080808;
      --paper-dark: #000000;
      --ink: #f2f5f7;
      --ink-mute: #8b96a0;
      --bone: #0d0d0d;
      --line: #222222;
      --shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.7);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --paper: #000000;
        --paper-warm: #080808;
        --paper-dark: #000000;
        --ink: #f2f5f7;
        --ink-mute: #8b96a0;
        --bone: #0d0d0d;
        --line: #222222;
        --shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.7);
      }
    }
    html, body {
      min-height: 100%;
      background: var(--paper);
      color: var(--ink);
      font-family: 'Albert Sans', -apple-system, system-ui, sans-serif;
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
      width: 100%; max-width: 440px;
      background: var(--bone);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 48px 32px;
      box-shadow: var(--shadow);
      text-align: center;
    }
    h1 {
      font-size: 32px; font-weight: 700; color: var(--ink);
      margin-bottom: 12px;
    }
    p {
      font-size: 14px; line-height: 1.65;
      color: var(--ink-mute); margin-bottom: 0;
    }
  </style>
</head>
<body>
  <div class="bg-glow" aria-hidden="true"></div>
  <div class="page-wrap">
    <div class="card">
      <h1>503 Service Unavailable</h1>
      <p>No server is available to handle this request.</p>
    </div>
  </div>
</body>
</html>`;

module.exports = function renderFake503() {
  return HTML;
};
