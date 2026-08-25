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
      --discord: #5865f2;
      --shadow: 0 30px 60px -30px rgba(38, 38, 38, 0.16);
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
        --discord: #5865f2;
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
    .page-wrap {
      position: relative; z-index: 10; min-height: 100vh;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 40px 20px;
    }
    .card {
      position: relative; width: 100%; max-width: 460px;
      background: var(--bone);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 40px 32px;
      box-shadow: var(--shadow);
      text-align: center;
    }
    .check-box {
      width: 68px; height: 68px; border-radius: 12px;
      background: linear-gradient(135deg, rgba(34, 197, 94, 0.12), rgba(34, 197, 94, 0.08));
      border: 1px solid rgba(34, 197, 94, 0.3);
      box-shadow: 0 4px 12px rgba(34, 197, 94, 0.1);
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 16px;
      color: #22c55e;
      font-size: 32px;
      font-weight: 700;
    }
    .brand-tag {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px; font-weight: 700; letter-spacing: 2px;
      text-transform: uppercase; color: var(--coral); margin-bottom: 8px;
    }
    .title {
      font-family: 'Outfit', sans-serif;
      font-size: 28px; font-weight: 700; letter-spacing: -0.5px;
      color: var(--ink); margin-bottom: 6px;
    }
    .desc {
      font-size: 14px; line-height: 1.65; color: var(--ink-mute); margin-bottom: 24px;
    }
    .key-label {
      font-size: 12px; color: var(--ink-faint); margin-bottom: 8px; font-weight: 600;
    }
    .key-box {
      font-family: 'Space Grotesk', monospace;
      font-size: 14px; font-weight: 700;
      color: var(--coral);
      background: var(--paper-dark);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 14px 16px;
      letter-spacing: 1.5px;
      cursor: pointer;
      margin-bottom: 22px;
      word-break: break-all;
      overflow-wrap: break-word;
      line-height: 1.6;
      transition: all 0.2s ease;
    }
    .key-box:hover {
      background: var(--paper-warm);
      border-color: var(--coral);
      box-shadow: 0 4px 12px rgba(0, 248, 185, 0.1);
    }
    .btn {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      width: 100%; height: 50px; border-radius: 10px;
      color: #fff; font-size: 15px; font-weight: 600;
      text-decoration: none; transition: all 0.2s ease;
      border: none; font-family: inherit; cursor: pointer;
    }
    .btn-blog {
      background: linear-gradient(135deg, var(--discord), #4752c4);
      box-shadow: 0 10px 24px rgba(88, 101, 242, 0.28);
      margin-bottom: 12px;
    }
    .btn-blog:hover {
      transform: translateY(-2px);
      box-shadow: 0 14px 30px rgba(88, 101, 242, 0.38);
    }
    .btn-key {
      background: linear-gradient(135deg, rgba(0, 248, 185, 0.15), rgba(0, 248, 185, 0.25));
      border: 1px solid var(--line);
      color: var(--coral);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
    }
    .btn-key:hover {
      background: linear-gradient(135deg, rgba(0, 248, 185, 0.25), rgba(0, 248, 185, 0.35));
      transform: translateY(-1px);
      box-shadow: 0 8px 16px rgba(0, 248, 185, 0.12);
      border-color: var(--coral);
    }
    .hint {
      margin-top: 18px; color: var(--ink-faint); font-size: 12px; line-height: 1.5;
    }
    .step-row {
      display: flex; align-items: center; gap: 10px;
      font-size: 13px; color: var(--ink-mute);
      background: var(--paper-dark);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 12px 14px;
      margin-bottom: 16px;
      text-align: left;
    }
    .step-dot {
      width: 20px; height: 20px; border-radius: 50%;
      background: var(--coral);
      color: var(--bone);
      font-size: 11px; font-weight: 800;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
  </style>
</head>
<body>
  <div class="page-wrap">
    <div class="card">
      <div class="check-box">✓</div>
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
        Continue to the Blog ↗
      </a>

      <a class="btn btn-key" href="/api/keys/finish">I finished — Get my key</a>

      <div class="hint">
        The blog opens in a new tab. When you are done, come back here and press
        "Get my key" — or just copy the code above.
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
