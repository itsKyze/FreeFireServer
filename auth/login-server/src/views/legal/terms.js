'use strict';

const HTML = `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>PROJECT EUXISS — Terms of Service</title>
  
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
      --danger-bg: rgba(239, 68, 68, 0.08);
      --danger-border: rgba(239, 68, 68, 0.3);
      --text: #ffffff;
      --text-muted: rgba(255, 255, 255, 0.72);
      --text-dim: rgba(255, 255, 255, 0.48);
    }
    html, body {
      min-height: 100%;
      background: var(--bg);
      color: var(--text-muted);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
    }
    .ambient-canvas {
      position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
    }
    .orb {
      position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.25;
    }
    .orb-1 {
      width: 500px; height: 500px; top: -100px; left: 50%; transform: translateX(-50%);
      background: radial-gradient(circle, rgba(0, 248, 185, 0.6) 0%, rgba(124, 58, 237, 0.3) 60%, transparent 75%);
    }
    .bg-grid {
      position: fixed; inset: 0; z-index: 1; pointer-events: none;
      background-image: 
        linear-gradient(rgba(0, 248, 185, 0.035) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0, 248, 185, 0.035) 1px, transparent 1px);
      background-size: 52px 52px;
    }
    .container {
      position: relative; z-index: 10; max-width: 780px; margin: 0 auto;
      padding: 48px 24px 64px;
    }
    .card {
      background: var(--glass);
      backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
      border: 1px solid var(--glass-border);
      border-radius: 22px;
      padding: 38px 34px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(0, 248, 185, 0.08);
    }
    .brand-tag {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px; font-weight: 700; letter-spacing: 4px;
      text-transform: uppercase; color: var(--cyan); margin-bottom: 8px;
    }
    h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 28px; font-weight: 700; color: #fff; margin-bottom: 24px;
    }
    h2 {
      font-family: 'Outfit', sans-serif;
      font-size: 16px; font-weight: 700; color: var(--cyan);
      text-transform: uppercase; letter-spacing: 1px;
      margin-top: 28px; margin-bottom: 10px;
    }
    p { font-size: 14px; margin: 10px 0; color: var(--text-muted); }
    .disclaimer {
      background: var(--danger-bg);
      border: 1px solid var(--danger-border);
      border-radius: 12px;
      padding: 14px 18px;
      margin-bottom: 24px;
    }
    .disclaimer p { color: #fca5a5; margin: 0; font-size: 13px; }
    .disclaimer strong { color: #f87171; }
    a { color: var(--cyan); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .back {
      display: inline-flex; align-items: center; gap: 8px;
      margin-top: 32px; color: var(--cyan); font-size: 13px; font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="ambient-canvas" aria-hidden="true">
    <div class="orb orb-1"></div>
  </div>
  <div class="bg-grid" aria-hidden="true"></div>

  <div class="container">
    <div class="card">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
        <img src="https://cdn.11-eleven.xyz/assets/branding/logo.png" alt="Euxiss" width="28" height="28" style="object-fit:contain;border-radius:6px;">
        <div class="brand-tag" style="margin:0;">PROJECT EUXISS</div>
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

      <a class="back" href="/login">&larr; Return to Login Portal</a>
    </div>
  </div>
</body>
</html>`;

module.exports = function renderTerms() {
  return HTML;
};
