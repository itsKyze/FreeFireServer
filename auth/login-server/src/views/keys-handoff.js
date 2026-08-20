'use strict';

const { escapeHtml } = require('./_util');

// Handoff page rendered AFTER a /keys Discord OAuth completes.  The key is NOT
// embedded — it is fetched client-side via /api/keys/redeem with the claim token
// cookie.  This prevents the key from appearing in the HTML source or URL.
module.exports = function renderKeysHandoffPage({ blogUrl }) {
  const safeBlogUrl = escapeHtml(blogUrl || 'https://alpharede.com/');
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>PROJECT EUXISS — Access Key</title>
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
      --discord: #5865f2;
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
    .ambient-canvas { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
    .orb { position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.25; animation: floatOrb 18s ease-in-out infinite alternate; }
    .orb-1 { width: 500px; height: 500px; top: -100px; left: 50%; transform: translateX(-50%); background: radial-gradient(circle, rgba(0,248,185,0.6) 0%, rgba(0,248,185,0.2) 60%, transparent 75%); }
    .orb-2 { width: 400px; height: 400px; bottom: -80px; right: 10%; background: radial-gradient(circle, rgba(0,248,185,0.4) 0%, rgba(0,248,185,0.1) 60%, transparent 75%); }
    @keyframes floatOrb { 0% { transform: translate(-50%, 0) scale(1); } 100% { transform: translate(-55%, -20px) scale(0.95); } }
    .bg-grid { position: fixed; inset: 0; z-index: 1; pointer-events: none; background-image: linear-gradient(rgba(0,248,185,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(0,248,185,0.035) 1px, transparent 1px); background-size: 52px 52px; }
    .page-wrap { position: relative; z-index: 10; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 32px 20px; }
    .card { position: relative; width: 100%; max-width: 460px; background: var(--glass); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px); border: 1px solid var(--glass-border); border-radius: 22px; padding: 36px 32px 30px; box-shadow: 0 24px 60px rgba(0,0,0,0.6), 0 0 40px rgba(0,248,185,0.1); text-align: center; }
    .card::before { content: ''; position: absolute; top: 0; left: 15%; right: 15%; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), rgba(0,248,185,0.8), rgba(255,255,255,0.5), transparent); }
    .check-box { width: 68px; height: 68px; border-radius: 20px; background: linear-gradient(135deg, rgba(25,18,42,0.95), rgba(12,10,22,0.95)); border: 1px solid var(--glass-border); box-shadow: 0 10px 25px rgba(0,0,0,0.4), 0 0 30px rgba(0,248,185,0.2); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; color: var(--cyan); font-size: 28px; }
    .brand-tag { font-family: 'Space Grotesk', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 4px; text-transform: uppercase; color: var(--cyan); opacity: 0.9; margin-bottom: 8px; }
    .title { font-family: 'Outfit', sans-serif; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; background: linear-gradient(90deg, #ffffff 0%, #d8fbf2 45%, var(--cyan) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 6px; }
    .desc { font-size: 13.5px; line-height: 1.6; color: var(--text-muted); margin-bottom: 20px; }
    .key-label { font-size: 12px; color: var(--text-dim); margin-bottom: 8px; }
    .key-box { font-family: 'Space Grotesk', monospace; font-size: 15px; font-weight: 700; color: var(--cyan); background: rgba(0,248,185,0.1); border: 1px dashed var(--glass-border); border-radius: 10px; padding: 12px 14px; letter-spacing: 1.5px; cursor: pointer; margin-bottom: 22px; word-break: break-all; overflow-wrap: break-word; line-height: 1.6; }
    .btn { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; height: 50px; border-radius: 14px; color: #fff; font-size: 15px; font-weight: 700; text-decoration: none; transition: all 0.2s ease; border: none; font-family: inherit; cursor: pointer; }
    .btn-blog { background: linear-gradient(135deg, var(--discord), #4752c4); box-shadow: 0 6px 20px rgba(88,101,242,0.35); margin-bottom: 12px; }
    .btn-blog:hover { transform: translateY(-1.5px); box-shadow: 0 10px 30px rgba(88,101,242,0.5); }
    .btn-key { background: linear-gradient(135deg, rgba(0,248,185,0.25), rgba(0,248,185,0.45)); border: 1px solid var(--glass-border); box-shadow: 0 10px 24px var(--cyan-glow); }
    .btn-key:hover { background: linear-gradient(135deg, rgba(0,248,185,0.45), rgba(0,248,185,0.65)); transform: translateY(-1.5px); box-shadow: 0 14px 32px rgba(0,248,185,0.45); }
    .hint { margin-top: 18px; color: var(--text-dim); font-size: 11.5px; line-height: 1.5; }
    .step-row { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--text-muted); background: rgba(88,101,242,0.08); border: 1px solid rgba(88,101,242,0.2); border-radius: 10px; padding: 10px 12px; margin-bottom: 12px; text-align: left; }
    .step-dot { width: 18px; height: 18px; border-radius: 50%; background: var(--cyan); color: #061018; font-size: 11px; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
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
      <div class="check-box">&#10003;</div>
      <div class="brand-tag">PROJECT EUXISS</div>
      <h1 class="title">Discord Connected</h1>
      <p class="desc">Your Discord account has been linked. Your access key is ready below.</p>

      <div class="key-label">YOUR ACCESS KEY</div>
      <div class="key-box" id="keyBox" onclick="copyKey()" title="Click to copy">Loading...</div>

      <div class="step-row">
        <span class="step-dot">1</span>
        <span>Visit the blog to finish the required steps.</span>
      </div>

      <a class="btn btn-blog" href="${safeBlogUrl}" target="_blank" rel="noopener">
        Continue to the Blog &#8599;
      </a>

      <a class="btn btn-key" href="${keysUrl}">I finished &mdash; Get my key</a>

      <div class="hint">
        The blog opens in a new tab. When you are done, come back here and press
        &ldquo;Get my key&rdquo; &mdash; or just copy the code above.
      </div>
    </div>
  </div>

  <script>
    async function loadKey() {
      try {
        const res = await fetch('/api/keys/redeem', { method: 'POST', credentials: 'same-origin' });
        if (!res.ok) throw new Error('claim invalid');
        const data = await res.json();
        document.getElementById('keyBox').textContent = data.key;
        document.getElementById('keyBox').dataset.key = data.key;
      } catch (e) {
        document.getElementById('keyBox').textContent = 'EXPIRED — reconnect Discord';
        document.getElementById('keyBox').style.opacity = '0.5';
        document.getElementById('keyBox').style.cursor = 'default';
      }
    }
    loadKey();

    function copyKey() {
      const key = document.getElementById('keyBox').dataset.key;
      if (!key) return;
      navigator.clipboard.writeText(key).then(() => {
        const el = document.getElementById('keyBox');
        const orig = el.textContent;
        el.textContent = 'COPIED!';
        setTimeout(() => { el.textContent = orig; }, 1500);
      });
    }
  </script>
</body>
</html>`;
};