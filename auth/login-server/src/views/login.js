'use strict';

const { escapeHtml } = require('./_util');

module.exports = function renderLoginPage({ discordAuthorizeUrl, pairId }) {
  const href = escapeHtml(discordAuthorizeUrl);
  const pair = escapeHtml(pairId);
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>EUXISS SERVER — Portal de Acceso</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@500;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      --bg: #07060d;
      --glass: rgba(25, 18, 38, 0.65);
      --glass-border: rgba(180, 120, 255, 0.25);
      --purple: #7c3aed;
      --purple-light: #a78bfa;
      --discord: #5865f2;
      --success: #6ee7a0;
      --text: #ffffff;
      --text-muted: rgba(255, 255, 255, 0.72);
      --text-dim: rgba(255, 255, 255, 0.48);
    }
    html, body {
      min-height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: 'Inter', system-ui, sans-serif;
      overflow-x: hidden;
    }
    .ambient-canvas {
      position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
    }
    .orb {
      position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.28;
    }
    .orb-1 {
      width: 500px; height: 500px; top: -100px; left: 50%; transform: translateX(-50%);
      background: radial-gradient(circle, rgba(139, 92, 246, 0.8) 0%, rgba(109, 40, 217, 0.4) 60%, transparent 75%);
    }
    .orb-2 {
      width: 400px; height: 400px; bottom: -80px; right: 10%;
      background: radial-gradient(circle, rgba(88, 101, 242, 0.7) 0%, rgba(76, 29, 149, 0.3) 60%, transparent 75%);
    }
    .bg-grid {
      position: fixed; inset: 0; z-index: 1; pointer-events: none;
      background-image: 
        linear-gradient(rgba(180, 120, 255, 0.035) 1px, transparent 1px),
        linear-gradient(90deg, rgba(180, 120, 255, 0.035) 1px, transparent 1px);
      background-size: 52px 52px;
    }
    .page-wrap {
      position: relative; z-index: 10; min-height: 100vh;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 32px 20px;
    }
    .card {
      width: 100%; max-width: 440px;
      background: var(--glass);
      backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
      border: 1px solid var(--glass-border);
      border-radius: 22px;
      padding: 34px 34px 30px;
      box-shadow: 
        0 24px 60px rgba(0, 0, 0, 0.55),
        0 0 50px rgba(120, 60, 255, 0.08),
        inset 0 1px 1px rgba(255, 255, 255, 0.15);
      text-align: center;
    }
    .card::before {
      content: ''; position: absolute; top: 0; left: 15%; right: 15%; height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), rgba(192, 132, 252, 0.6), rgba(255, 255, 255, 0.45), transparent);
    }
    .logo-box {
      width: 68px; height: 68px; border-radius: 20px;
      background: linear-gradient(135deg, rgba(35, 22, 58, 0.9), rgba(18, 12, 30, 0.95));
      border: 1px solid rgba(180, 120, 255, 0.3);
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4), 0 0 30px rgba(147, 51, 234, 0.25);
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 16px;
    }
    .brand-label {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px; font-weight: 600; letter-spacing: 4px; text-transform: uppercase;
      color: #c4b5fd; margin-bottom: 8px;
    }
    h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 27px; font-weight: 700; letter-spacing: -0.5px;
      background: linear-gradient(90deg, #ffffff 0%, #f1ebff 45%, #d8c4ff 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      margin-bottom: 6px;
    }
    .subtitle {
      font-size: 13px; color: rgba(255, 255, 255, 0.65); margin-bottom: 18px;
    }
    .badge {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(34, 197, 94, 0.08); border: 1px solid rgba(34, 197, 94, 0.35);
      color: var(--success); padding: 6px 14px; border-radius: 999px;
      font-size: 12px; font-weight: 500; margin-bottom: 20px;
    }
    .pulse-dot {
      width: 7px; height: 7px; border-radius: 50%; background: #22c55e;
      box-shadow: 0 0 8px #22c55e;
    }
    .desc {
      font-size: 13.5px; line-height: 1.65; color: var(--text-muted); margin-bottom: 22px;
    }
    .btn-discord {
      display: flex; align-items: center; justify-content: center; gap: 12px;
      width: 100%; height: 52px;
      background: linear-gradient(135deg, #5865f2 0%, #4752c4 100%);
      border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 14px;
      color: #fff; font-size: 15px; font-weight: 600; text-decoration: none;
      box-shadow: 0 10px 24px rgba(88, 101, 242, 0.28);
      transition: all 0.25s ease;
    }
    .btn-discord:hover {
      transform: translateY(-1.5px); filter: brightness(1.08);
      box-shadow: 0 14px 30px rgba(88, 101, 242, 0.38);
    }
    .waiting {
      margin-top: 16px; display: flex; align-items: center; justify-content: center;
      gap: 10px; color: var(--text-dim); font-size: 13px;
    }
    #spinner {
      width: 14px; height: 14px; border-radius: 50%;
      border: 2px solid rgba(180, 120, 255, 0.2); border-top-color: var(--purple-light);
      animation: spin 0.9s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .status.error { color: #f87171; }
    .privacy {
      font-size: 11.5px; line-height: 1.6; color: var(--text-dim); margin-top: 18px;
    }
    .disc {
      text-align: center; margin-top: 22px; font-size: 11px; color: rgba(255, 255, 255, 0.35);
      max-width: 420px;
    }
    .disc strong { color: rgba(255, 255, 255, 0.55); }
  </style>
</head>
<body data-pair-id="${pair}">
  <div class="ambient-canvas" aria-hidden="true">
    <div class="orb orb-1"></div>
    <div class="orb orb-2"></div>
  </div>
  <div class="bg-grid" aria-hidden="true"></div>

  <div class="page-wrap">
    <div class="card">
      <div class="logo-box">
        <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
          <path d="M18 3L30 9.5V19C30 26.2 24.9 32.8 18 34.5C11.1 32.8 6 26.2 6 19V9.5L18 3Z" fill="#9333ea" stroke="rgba(192, 132, 252, 0.6)" stroke-width="1.5"/>
          <path d="M18 10L23.5 15.5L18 25L12.5 15.5L18 10Z" fill="#ffffff"/>
        </svg>
      </div>

      <div class="brand-label">PROJECT SAMEL</div>
      <h1>Pase de acceso</h1>
      <p class="subtitle">Free Fire 2022 · servidor privado</p>

      <div class="badge">
        <span class="pulse-dot"></span>
        <span>597 de 600 plazas libres</span>
      </div>

      <p class="desc">
        Enlaza tu cuenta de Discord. Es la que llevará el acceso, así que usa la misma con la que entras al juego.
      </p>

      <a class="btn-discord" href="${href}">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
        </svg>
        Entrar con Discord
      </a>

      <div class="waiting">
        <div id="spinner"></div>
        <div id="status" class="status">Esperando inicio de sesión&hellip;</div>
      </div>

      <p class="privacy">
        Solo leemos tu nombre y si tu correo está confirmado. No podemos ver tus mensajes ni escribir por ti.
      </p>
    </div>

    <p class="disc">
      Este es un proyecto comunitario independiente. No está afiliado a <strong>Garena</strong> ni a <strong>Free Fire</strong>.
    </p>
  </div>

  <script src="/static/dialog.js"></script>
</body>
</html>`;
};
