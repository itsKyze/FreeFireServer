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
  
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@500;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  
  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      --bg: #07060d;
      --glass: rgba(20, 15, 34, 0.72);
      --glass-border: rgba(0, 248, 185, 0.24);
      --cyan: #00f8b9;
      --cyan-glow: rgba(0, 248, 185, 0.35);
      --danger: #f87171;
      --danger-bg: rgba(239, 68, 68, 0.12);
      --danger-border: rgba(239, 68, 68, 0.35);
      --text: #ffffff;
      --text-muted: rgba(255, 255, 255, 0.72);
      --text-dim: rgba(255, 255, 255, 0.48);
    }
    html, body {
      min-height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }
    .ambient-canvas {
      position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
    }
    .orb {
      position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.25;
      animation: floatOrb 18s ease-in-out infinite alternate;
    }
    .orb-1 {
      width: 500px; height: 500px; top: -100px; left: 50%; transform: translateX(-50%);
      background: radial-gradient(circle, rgba(0, 248, 185, 0.5) 0%, rgba(0, 248, 185, 0.15) 60%, transparent 75%);
    }
    .orb-2 {
      width: 400px; height: 400px; bottom: -80px; right: 10%;
      background: radial-gradient(circle, rgba(0, 248, 185, 0.4) 0%, rgba(0, 248, 185, 0.1) 60%, transparent 75%);
    }
    @keyframes floatOrb {
      0% { transform: translate(-50%, 0) scale(1); }
      100% { transform: translate(-55%, -20px) scale(0.95); }
    }
    .bg-grid {
      position: fixed; inset: 0; z-index: 1; pointer-events: none;
      background-image: 
        linear-gradient(rgba(0, 248, 185, 0.035) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0, 248, 185, 0.035) 1px, transparent 1px);
      background-size: 52px 52px;
    }
    .page-wrap {
      position: relative; z-index: 10; min-height: 100vh;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 32px 20px;
    }
    .card {
      position: relative; width: 100%; max-width: 440px;
      background: var(--glass);
      backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
      border: 1px solid var(--glass-border);
      border-radius: 22px;
      padding: 36px 32px 30px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(0, 248, 185, 0.1);
      text-align: center;
    }
    .card::before {
      content: ''; position: absolute; top: 0; left: 15%; right: 15%; height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.5), rgba(248, 113, 113, 0.8), rgba(255, 255, 255, 0.5), transparent);
    }
    .icon-box {
      width: 68px; height: 68px; border-radius: 20px;
      background: var(--danger-bg); border: 1px solid var(--danger-border);
      color: var(--danger); font-size: 28px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 16px;
    }
    .brand-tag {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px; font-weight: 700; letter-spacing: 4px;
      text-transform: uppercase; color: var(--cyan); opacity: 0.9; margin-bottom: 8px;
    }
    .title {
      font-family: 'Outfit', sans-serif;
      font-size: 24px; font-weight: 700; letter-spacing: -0.5px;
      color: #fff; margin-bottom: 8px;
    }
    .desc {
      font-size: 13.5px; line-height: 1.6; color: var(--text-muted); margin-bottom: 24px;
    }
    .btn-return {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      width: 100%; height: 50px;
      background: linear-gradient(135deg, rgba(0, 248, 185, 0.25), rgba(0, 248, 185, 0.45));
      border: 1px solid var(--glass-border);
      border-radius: 14px;
      color: #fff; font-size: 15px; font-weight: 700; text-decoration: none;
      box-shadow: 0 10px 24px var(--cyan-glow);
      transition: all 0.2s ease;
    }
    .btn-return:hover {
      background: linear-gradient(135deg, rgba(0, 248, 185, 0.45), rgba(0, 248, 185, 0.65));
      transform: translateY(-1.5px);
      box-shadow: 0 14px 32px rgba(0, 248, 185, 0.45);
    }
    .hint {
      margin-top: 18px; color: var(--text-dim); font-size: 11.5px; line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="ambient-canvas" aria-hidden="true">
    <div class="orb orb-1"></div>
    <div class="orb orb-2"></div>
  </div>
  <div class="bg-grid" aria-hidden="true"></div>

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
