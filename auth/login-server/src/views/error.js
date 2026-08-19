'use strict';

const { escapeHtml } = require('./_util');

module.exports = function renderErrorPage({ title, message }) {
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message);
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>${safeTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@500;700&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      --bg: #07060d;
      --glass: rgba(25, 18, 38, 0.65);
      --glass-border: rgba(180, 120, 255, 0.25);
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
      font-family: 'Inter', system-ui, sans-serif;
    }
    .page-wrap {
      min-height: 100vh;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 24px 20px;
    }
    .card {
      width: 100%; max-width: 440px;
      background: var(--glass);
      backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
      border: 1px solid var(--glass-border);
      border-radius: 22px;
      padding: 36px 32px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55), 0 0 50px rgba(120, 60, 255, 0.08);
      text-align: center;
    }
    .icon-box {
      width: 60px; height: 60px; border-radius: 18px;
      background: var(--danger-bg); border: 1px solid var(--danger-border);
      color: var(--danger); font-size: 26px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 16px;
    }
    h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 22px; font-weight: 700; margin-bottom: 10px; color: #fff;
    }
    p {
      color: var(--text-muted); font-size: 13.5px; line-height: 1.6; margin-bottom: 20px;
    }
    .btn-return {
      display: inline-flex; align-items: center; justify-content: center;
      padding: 12px 24px; border-radius: 12px;
      background: rgba(124, 58, 237, 0.3); border: 1px solid rgba(180, 120, 255, 0.35);
      color: #fff; text-decoration: none; font-size: 14px; font-weight: 600;
      transition: all 0.2s ease;
    }
    .btn-return:hover {
      background: rgba(124, 58, 237, 0.6);
    }
    .hint {
      margin-top: 20px; font-size: 11.5px; color: var(--text-dim);
    }
  </style>
</head>
<body>
  <div class="page-wrap">
    <div class="card">
      <div class="icon-box">!</div>
      <h1>${safeTitle}</h1>
      <p>${safeMessage}</p>
      <a href="/login" class="btn-return">Volver al Inicio</a>
      <div class="hint">Puedes cerrar esta ventana de forma segura.</div>
    </div>
  </div>
</body>
</html>`;
};
