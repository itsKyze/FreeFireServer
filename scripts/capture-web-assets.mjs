import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const webDir = path.join(root, 'cdn', 'assets', 'web');
const tutDir = path.join(webDir, 'tutorials');
fs.mkdirSync(tutDir, { recursive: true });

const bravePaths = [
  'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
  path.join(process.env.LOCALAPPDATA || '', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'),
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browser = bravePaths.find((p) => p && fs.existsSync(p));
if (!browser) throw new Error('No Chromium browser found');

const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'kyze-cap-'));
const port = 9229;

const proc = spawn(
  browser,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpProfile}`,
    'about:blank',
  ],
  { stdio: 'ignore' }
);

async function waitForCdp() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('CDP did not become ready');
}

function makeClient(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();
    const waiters = new Map();

    ws.onopen = () => resolve({
      send(method, params = {}) {
        const id = nextId++;
        return new Promise((res, rej) => {
          pending.set(id, { res, rej });
          ws.send(JSON.stringify({ id, method, params }));
        });
      },
      once(eventName, timeoutMs = 15000) {
        return new Promise((res) => {
          const t = setTimeout(() => res(), timeoutMs);
          const arr = waiters.get(eventName) || [];
          arr.push(() => { clearTimeout(t); res(); });
          waiters.set(eventName, arr);
        });
      },
      close() { ws.close(); },
    });
    ws.onerror = reject;
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      } else if (msg.method && waiters.has(msg.method)) {
        const arr = waiters.get(msg.method);
        waiters.set(msg.method, []);
        arr.forEach((fn) => fn(msg.params));
      }
    };
  });
}

const shots = [
  { url: 'https://auth.zyron.site/keys',     out: path.join(tutDir, 'step-1.png'),       w: 1280, h: 800 },
  { url: 'https://auth.zyron.site/register', out: path.join(tutDir, 'step-2.png'),       w: 1280, h: 1240 },
  { url: 'https://download.zyron.site/',     out: path.join(tutDir, 'step-3.png'),       w: 1280, h: 800 },
  { url: 'https://auth.zyron.site/login',    out: path.join(webDir, 'about-secure.png'), w: 1280, h: 820 },
];

try {
  const wsUrl = await waitForCdp();
  const cdp = await makeClient(wsUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  for (const s of shots) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: s.w,
      height: s.h,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const loadP = cdp.once('Page.loadEventFired', 15000);
    await cdp.send('Page.navigate', { url: s.url });
    await loadP;
    await new Promise((r) => setTimeout(r, 900));

    // Dismiss/hide cookie banner & scrollbars cleanly
    await cdp.send('Runtime.evaluate', {
      expression: `
        localStorage.setItem('site_cookie_consent', JSON.stringify({ necessary: true, analytics: true, saved: true }));
        document.querySelectorAll('#sp-cookie-banner, .sp-banner, .sp-backdrop, [id*="cookie"], [class*="cookie-banner"]').forEach(el => el.remove());
        document.documentElement.style.overflow = 'hidden';
      `,
    });
    await new Promise((r) => setTimeout(r, 250));

    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(s.out, Buffer.from(data, 'base64'));
    console.log('Captured:', s.out, fs.statSync(s.out).size, 'bytes');
  }
  cdp.close();
} finally {
  try { proc.kill('SIGKILL'); } catch {}
  try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch {}
}
