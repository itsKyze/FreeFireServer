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
      --paper: #fafafa;
      --ink: #262626;
      --ink-mute: #595959;
      --bone: #ffffff;
      --line: #d9d9d9;
      --shadow: 0 30px 60px -30px rgba(38, 38, 38, 0.16);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --paper: #0a0a0a;
        --ink: #f2f5f7;
        --ink-mute: #8b96a0;
        --bone: #111111;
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
    .page-wrap {
      position: relative; min-height: 100vh;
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
