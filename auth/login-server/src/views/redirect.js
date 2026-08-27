'use strict';

const { escapeHtml } = require('./_util');

/**
 * Sign-in Complete / Redirect Page - Liquid Glass Edition
 */
module.exports = function renderCompletePage(redirectUrl) {
  const safeUrl = escapeHtml(redirectUrl);

  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <meta http-equiv="refresh" content="0; url=${safeUrl}">
  <title>PROJECT EUXISS — Sign-in Complete</title>

  <link rel="icon" type="image/png" href="/assets/branding/logo.png">
  <link rel="apple-touch-icon" href="/assets/branding/logo.png">

  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@600;700&display=swap" rel="stylesheet">

  <!-- Liquid Glass Master Stylesheet -->
  <link rel="stylesheet" href="/static/liquid-glass.css">

  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      min-height: 100vh;
      background-color: var(--lg-bg-base, #06080a);
      color: var(--lg-text-primary, #f2f5f8);
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
      display: flex;
      flex-direction: column;
    }
    .page-wrap {
      position: relative;
      z-index: 10;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
    }
    .card-wrap {
      width: 100%;
      max-width: 460px;
      animation: cardFloatIn 0.65s var(--lg-ease, cubic-bezier(0.16, 1, 0.3, 1)) both;
    }
    @keyframes cardFloatIn {
      from { opacity: 0; transform: translateY(24px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .complete-card {
      padding: 44px 36px 38px;
      text-align: center;
    }
    .check-box {
      width: 68px;
      height: 68px;
      border-radius: var(--lg-radius-md, 14px);
      background: var(--lg-success-bg, rgba(16, 185, 129, 0.12));
      border: 1px solid var(--lg-success-border, rgba(16, 185, 129, 0.35));
      color: var(--lg-success, #10b981);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 18px;
      box-shadow: 0 10px 25px -5px rgba(16, 185, 129, 0.25);
    }
    .title {
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.5px;
      color: var(--lg-text-primary, #f2f5f8);
      margin: 14px 0 8px;
    }
    .desc {
      font-size: 14.5px;
      line-height: 1.65;
      color: var(--lg-text-secondary, #a0aec0);
      margin-bottom: 28px;
    }
  </style>
</head>
<body>
  <!-- Ambient Atmospheric Canvas -->
  <div class="lg-ambient-canvas" aria-hidden="true"></div>

  <main class="page-wrap">
    <div class="card-wrap">
      <div class="lg-glass-3 lg-glass-highlight complete-card">
        
        <div class="check-box">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>

        <div class="lg-badge">
          <span class="lg-pulse-dot"></span>
          AUTHENTICATION SUCCESSFUL
        </div>

        <h1 class="title">Sign-in Complete</h1>
        <p class="desc">You have successfully authenticated with EUXISS Server. Returning to your destination...</p>

        <a href="${safeUrl}" class="lg-btn lg-btn-primary lg-btn-block">
          <span>Click here if not redirected →</span>
        </a>
      </div>
    </div>
  </main>
</body>
</html>`;
};
