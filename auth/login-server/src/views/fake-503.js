'use strict';

/**
 * 503 Service Unavailable View - Liquid Glass Edition
 */
const HTML = `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>503 Service Unavailable | PROJECT EUXISS</title>
  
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
    .status-card {
      padding: 44px 36px 38px;
      text-align: center;
    }
    .status-icon-box {
      width: 68px;
      height: 68px;
      border-radius: var(--lg-radius-md, 14px);
      background: rgba(255, 171, 0, 0.12);
      border: 1px solid rgba(255, 171, 0, 0.3);
      color: #ffab00;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 18px;
      box-shadow: 0 10px 25px -5px rgba(255, 171, 0, 0.25);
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
      <div class="lg-glass-3 lg-glass-highlight status-card">
        
        <div class="status-icon-box">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
        </div>

        <div class="lg-badge" style="color: #ffab00; border-color: rgba(255, 171, 0, 0.3); background: rgba(255, 171, 0, 0.1);">
          <span class="lg-pulse-dot" style="background: #ffab00; box-shadow: 0 0 10px #ffab00;"></span>
          503 ERROR
        </div>

        <h1 class="title">Service Unavailable</h1>
        <p class="desc">No server instance is currently available to handle this request. Please try again shortly.</p>

        <a href="/" class="lg-btn lg-btn-secondary lg-btn-block">
          <span>← Return to Home</span>
        </a>
      </div>
    </div>
  </main>
</body>
</html>`;

module.exports = function renderFake503() {
  return HTML;
};
