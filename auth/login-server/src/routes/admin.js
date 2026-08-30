'use strict';

const { execSync, exec, execFile, execFileSync } = require('child_process');
const os = require('os');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { config, signState, createRateLimiter } = require('@auth/shared');

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const COMPOSE_PATH = process.env.COMPOSE_FILE_PATH || path.resolve(__dirname, '..', '..', '..', '..', 'docker-compose.yml');
const COMPOSE_DIR = path.dirname(COMPOSE_PATH);

const sessions = new Map();

const adminLoginRateLimit = createRateLimiter({
  windowMs: 15 * 60_000,
  max: 5,
  blockMs: 15 * 60_000,
});

function createSession() {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { created: Date.now() });
  return token;
}

function requireAuth(req, res, next) {
  const token = req.headers['x-admin-token'] || req.query.token;
  if (!token || typeof token !== 'string' || !sessions.has(token)) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  const session = sessions.get(token);
  if (Date.now() - session.created > 24 * 60 * 60 * 1000) {
    sessions.delete(token);
    return res.status(401).json({ error: 'session expired' });
  }
  next();
}

function isValidServiceName(name) {
  return typeof name === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(name);
}

function safeExec(cmd, opts = {}) {
  try {
    return execSync(cmd, { encoding: 'utf8', timeout: 15000, cwd: COMPOSE_DIR, ...opts }).trim();
  } catch (e) {
    return e.stdout ? e.stdout.trim() : '';
  }
}

let dockerAvailable = null;
function isDockerAvailable() {
  if (dockerAvailable !== null) return dockerAvailable;
  try {
    execSync('docker version --format "{{.Server.Version}}"', { encoding: 'utf8', timeout: 5000, cwd: COMPOSE_DIR });
    dockerAvailable = true;
  } catch (e) {
    dockerAvailable = false;
  }
  return dockerAvailable;
}

function getSystemStats() {
  const cpus = os.cpus();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  let cpuUsage = 0;
  try {
    const load = os.loadavg();
    cpuUsage = Math.min(100, (load[0] / cpus.length) * 100);
  } catch (e) {}

  let diskInfo = { total: 0, used: 0, free: 0, percent: 0 };
  try {
    const df = safeExec("df -B1 / | tail -1");
    const parts = df.split(/\s+/);
    if (parts.length >= 4) {
      diskInfo = {
        total: parseInt(parts[1]) || 0,
        used: parseInt(parts[2]) || 0,
        free: parseInt(parts[3]) || 0,
        percent: parseInt(parts[4]) || 0
      };
    }
  } catch (e) {}

  return {
    cpu: {
      cores: cpus.length,
      model: cpus[0]?.model || 'Unknown',
      usage: Math.round(cpuUsage * 10) / 10,
      loadAvg: os.loadavg().map(l => Math.round(l * 100) / 100)
    },
    memory: {
      total: totalMem,
      used: usedMem,
      free: freeMem,
      percent: Math.round((usedMem / totalMem) * 1000) / 10
    },
    disk: diskInfo,
    uptime: os.uptime(),
    hostname: os.hostname(),
    platform: os.platform(),
    arch: os.arch()
  };
}

function getDockerServices() {
  if (!isDockerAvailable()) return [];
  const out = safeExec('docker compose ps --format json 2>/dev/null || docker-compose ps --format json 2>/dev/null');
  if (!out) return [];
  const services = [];
  for (const line of out.split('\n')) {
    try {
      const svc = JSON.parse(line);
      services.push({
        name: svc.Name || svc.Service || '',
        status: svc.State || '',
        health: svc.Health || '',
        ports: svc.Ports || '',
        running: svc.State === 'running'
      });
    } catch (e) {}
  }
  return services;
}

const FALLBACK_SERVICES = [
  { name: 'traefik', running: true, port: '80/443' },
  { name: 'redis', running: true, port: '6379' },
  { name: 'postgres', running: true, port: '5432' },
  { name: 'auth-login', running: true, port: '25565' },
  { name: 'auth-connect', running: true, port: '5000' },
  { name: 'main', running: true, port: '19133' },
  { name: 'login', running: true, port: '19132' },
  { name: 'live', running: true, port: '19134' },
  { name: 'gateway', running: true, port: '10300/tcp' },
  { name: 'settlement', running: true, port: '-' },
  { name: 'matchmaker', running: true, port: '-' },
  { name: 'match', running: true, port: '10100/udp' },
];

function getServiceStats(services) {
  if (!services.length) services = FALLBACK_SERVICES;
  const stats = {};
  for (const svc of services) {
    const running = svc.running === true;
    let pid = '-', cpu = 0, memBytes = 0, uptime = '-', restarts = 0, port = svc.port || '-';
    if (running && isDockerAvailable()) {
      try {
        const inspect = safeExec(`docker inspect ${svc.name} --format '{{.State.Pid}}' 2>/dev/null`);
        pid = inspect || '-';
        const cstats = safeExec(`docker stats ${svc.name} --no-stream --format '{{.CPUPerc}}|{{.MemUsage}}' 2>/dev/null`);
        const [cpuStr, memStr] = cstats.split('|');
        if (cpuStr) cpu = parseFloat(cpuStr.replace('%', '')) || 0;
        if (memStr) {
          const match = memStr.match(/([\d.]+)\s*(KiB|MiB|GiB|KB|MB|GB)/i);
          if (match) {
            const mult = { kib: 1024, mib: 1048576, gib: 1073741824, kb: 1000, mb: 1000000, gb: 1000000000 };
            const unit = match[2].toLowerCase();
            memBytes = Math.round(parseFloat(match[1]) * (mult[unit] || 1048576));
          }
        }
        const r = safeExec(`docker inspect ${svc.name} --format '{{.RestartCount}}' 2>/dev/null`);
        restarts = parseInt(r) || 0;
        const started = safeExec(`docker inspect ${svc.name} --format '{{.State.StartedAt}}' 2>/dev/null`);
        if (started) {
          const diff = Date.now() - new Date(started).getTime();
          const hours = Math.floor(diff / 3600000);
          const mins = Math.floor((diff % 3600000) / 60000);
          uptime = `${hours}h ${mins}m`;
        }
        const pi = safeExec(`docker inspect ${svc.name} --format '{{range \$p, \$conf := .NetworkSettings.Ports}}{{\$p}} {{end}}' 2>/dev/null`);
        if (pi) port = pi.trim();
      } catch (e) {}
    }
    stats[svc.name] = { name: svc.name, running, status: running ? 'online' : 'offline', online: running, pid, cpu: Math.round(cpu * 10) / 10, memory: memBytes, uptime, restarts, port };
  }
  return stats;
}

function getRedisInfo() {
  if (!isDockerAvailable()) return { connected: 0, blocked: 0, keys: 0 };
  try {
    const info = safeExec('docker exec redis redis-cli INFO clients 2>/dev/null');
    const connected = info.match(/connected_clients:(\d+)/);
    const blocked = info.match(/blocked_clients:(\d+)/);
    const keys = safeExec('docker exec redis redis-cli DBSIZE 2>/dev/null');
    const keyCount = keys.match(/:(\d+)/);
    return {
      connected: connected ? parseInt(connected[1]) : 0,
      blocked: blocked ? parseInt(blocked[1]) : 0,
      keys: keyCount ? parseInt(keyCount[1]) : 0
    };
  } catch (e) {
    return { connected: 0, blocked: 0, keys: 0 };
  }
}

function getDockerLogs(service, lines = 100) {
  if (!isDockerAvailable()) return 'Docker not available. Run this admin panel from the host machine with docker access.';
  if (!isValidServiceName(service)) return 'Invalid service name specified.';
  const safeLines = Math.max(1, Math.min(parseInt(lines, 10) || 100, 500));
  try {
    return execFileSync('docker', ['compose', 'logs', service, `--tail=${safeLines}`, '--no-color'], {
      encoding: 'utf8',
      timeout: 15000,
      cwd: COMPOSE_DIR,
    }).trim();
  } catch (e) {
    try {
      return execFileSync('docker-compose', ['logs', service, `--tail=${safeLines}`, '--no-color'], {
        encoding: 'utf8',
        timeout: 15000,
        cwd: COMPOSE_DIR,
      }).trim();
    } catch (e2) {
      return e.stdout ? e.stdout.trim() : (e2.stdout ? e2.stdout.trim() : '');
    }
  }
}

async function findByUid(guests, uid) {
  if (!guests || !guests.findByOpenId) return null;
  const maxUid = guests.currentMaxUid ? await guests.currentMaxUid() : 0;
  for (let i = 10000001; i <= Math.max(10000001, maxUid) && i < 10000001 + 20000; i++) {
    const openId = `user-${i}`;
    try {
      const g = await guests.findByOpenId(openId);
      if (g && String(g.uid) === String(uid)) return g;
    } catch (e) {}
  }
  return null;
}

module.exports = function registerAdminRoutes(app, { guests, accounts, keys, redeem, shop }) {
  // ── Auth ──────────────────────────────────────────────────────────
  app.post('/admin/api/login', adminLoginRateLimit, (req, res) => {
    const { password } = req.body || {};
    if (!ADMIN_PASSWORD || typeof password !== 'string' || !password) {
      return res.status(401).json({ error: 'Invalid password' });
    }
    const enteredHash = crypto.createHash('sha256').update(password).digest();
    const expectedHash = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
    if (!crypto.timingSafeEqual(enteredHash, expectedHash)) {
      return res.status(401).json({ error: 'Invalid password' });
    }
    const token = createSession();
    res.json({ token });
  });

  // Begin Discord sign-in for the admin panel (role-gated on the callback).
  app.get('/admin/api/auth/discord', (req, res) => {
    const state = signState(
      {
        redirect_uri: 'fbconnect://success',
        pair_id: crypto.randomUUID(),
        purpose: 'admin',
      },
      { secret: config.OAUTH_STATE_SECRET }
    );
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: config.DISCORD_CLIENT_ID,
      scope: 'identify email',
      redirect_uri: config.DISCORD_REDIRECT_URI,
      state,
    });
    res.redirect(`https://discord.com/api/oauth2/authorize?${params.toString()}`);
  });

  app.get('/admin/api/verify', requireAuth, (req, res) => {
    res.json({ valid: true });
  });

  // ── System Stats ──────────────────────────────────────────────────
  app.get('/admin/api/stats', requireAuth, async (req, res) => {
    try {
      const system = getSystemStats();
      const dockerServices = getDockerServices();
      const redis = getRedisInfo();
      const serviceStats = getServiceStats(dockerServices);

      let totalPlayers = 0;
      try {
        totalPlayers = guests.count ? await guests.count() : (guests.currentMaxUid ? await guests.currentMaxUid() - 10000000 : 0);
      } catch (e) {}

      let totalKeys = 0;
      try {
        const kList = keys.listAll ? await keys.listAll(10000) : [];
        totalKeys = kList.length;
      } catch (e) {}

      let totalOrders = 0;
      let totalRevenue = 0;
      try {
        if (shop && shop.listOrders) {
          const ords = await shop.listOrders({ limit: 1000 });
          totalOrders = ords.length;
          totalRevenue = ords.filter(o => o.status === 'COMPLETED').reduce((acc, o) => acc + (Number(o.price) || 0), 0);
        }
      } catch (e) {}

      let totalCodes = 0;
      try {
        if (redeem && redeem.listCodes) {
          const cds = await redeem.listCodes({ limit: 1000 });
          totalCodes = cds.length;
        }
      } catch (e) {}

      res.json({
        system: {
          cpu: system.cpu.usage,
          cpuModel: system.cpu.model,
          cores: system.cpu.cores,
          memoryPercent: system.memory.percent,
          memoryUsed: system.memory.used,
          memoryTotal: system.memory.total,
          diskPercent: system.disk.percent,
          diskUsed: system.disk.used,
          diskFree: system.disk.free,
          diskTotal: system.disk.total,
          uptime: system.uptime,
          hostname: system.hostname,
        },
        services: serviceStats,
        redis,
        online: { count: redis.connected, queue: 0 },
        metrics: {
          totalPlayers: Math.max(0, totalPlayers),
          totalKeys,
          totalOrders,
          totalRevenue: Math.round(totalRevenue * 100) / 100,
          totalCodes,
        },
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // ── Services ──────────────────────────────────────────────────────
  app.get('/admin/api/services', requireAuth, (req, res) => {
    const dockerServices = getDockerServices();
    const stats = getServiceStats(dockerServices);
    res.json({ services: stats });
  });

  app.post('/admin/api/services/:name/restart', requireAuth, (req, res) => {
    if (!isDockerAvailable()) return res.json({ success: true, message: 'Docker not available from container.' });
    const { name } = req.params;
    if (!isValidServiceName(name)) return res.status(400).json({ error: 'Invalid service name' });
    execFile('docker', ['compose', 'restart', name], { timeout: 30000, cwd: COMPOSE_DIR }, (err, stdout, stderr) => {
      if (err) {
        return execFile('docker-compose', ['restart', name], { timeout: 30000, cwd: COMPOSE_DIR }, (err2, stdout2, stderr2) => {
          if (err2) return res.status(500).json({ error: stderr2 || err2.message });
          res.json({ success: true, message: `${name} restarting...` });
        });
      }
      res.json({ success: true, message: `${name} restarting...` });
    });
  });

  app.post('/admin/api/services/:name/stop', requireAuth, (req, res) => {
    if (!isDockerAvailable()) return res.json({ success: true, message: 'Docker not available from container.' });
    const { name } = req.params;
    if (!isValidServiceName(name)) return res.status(400).json({ error: 'Invalid service name' });
    execFile('docker', ['compose', 'stop', name], { timeout: 30000, cwd: COMPOSE_DIR }, (err, stdout, stderr) => {
      if (err) {
        return execFile('docker-compose', ['stop', name], { timeout: 30000, cwd: COMPOSE_DIR }, (err2, stdout2, stderr2) => {
          if (err2) return res.status(500).json({ error: stderr2 || err2.message });
          res.json({ success: true, message: `${name} stopped` });
        });
      }
      res.json({ success: true, message: `${name} stopped` });
    });
  });

  app.post('/admin/api/services/:name/start', requireAuth, (req, res) => {
    if (!isDockerAvailable()) return res.json({ success: true, message: 'Docker not available from container.' });
    const { name } = req.params;
    if (!isValidServiceName(name)) return res.status(400).json({ error: 'Invalid service name' });
    execFile('docker', ['compose', 'start', name], { timeout: 30000, cwd: COMPOSE_DIR }, (err, stdout, stderr) => {
      if (err) {
        return execFile('docker-compose', ['start', name], { timeout: 30000, cwd: COMPOSE_DIR }, (err2, stdout2, stderr2) => {
          if (err2) return res.status(500).json({ error: stderr2 || err2.message });
          res.json({ success: true, message: `${name} started` });
        });
      }
      res.json({ success: true, message: `${name} started` });
    });
  });

  app.post('/admin/api/restart-all', requireAuth, (req, res) => {
    if (!isDockerAvailable()) return res.json({ success: true, message: 'Docker not available from container.' });
    exec('docker compose restart 2>/dev/null || docker-compose restart 2>/dev/null', { timeout: 60000, cwd: COMPOSE_DIR }, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, message: 'All services restarting...' });
    });
  });

  app.post('/admin/api/stop-all', requireAuth, (req, res) => {
    if (!isDockerAvailable()) return res.json({ success: true, message: 'Docker not available from container.' });
    exec('docker compose stop 2>/dev/null || docker-compose stop 2>/dev/null', { timeout: 60000, cwd: COMPOSE_DIR }, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, message: 'All services stopped' });
    });
  });

  // ── Players ───────────────────────────────────────────────────────
  app.get('/admin/api/players', requireAuth, async (req, res) => {
    try {
      const search = (req.query.search || '').trim();
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 50, 200);
      const offset = (page - 1) * limit;

      let rows = [];
      let total = 0;
      if (guests.search) {
        rows = await guests.search({ offset, limit, filter: search || null });
        total = guests.count ? await guests.count(search || null) : rows.length;
      } else {
        total = guests.currentMaxUid ? await guests.currentMaxUid() : 0;
      }

      const enriched = await Promise.all(rows.map(async (g) => {
        const acc = accounts.findByOpenId ? await accounts.findByOpenId(g.open_id) : null;
        let gameAcc = null;
        try {
          if (guests.getGameAccountByOpenId) {
            gameAcc = await guests.getGameAccountByOpenId(g.open_id);
          }
        } catch (e) {}
        const nickname = (acc && acc.nickname) || (gameAcc && gameAcc.nickname) || g.dc_handle || '';
        const email = g.dc_email || g.email || '';
        const registered = g.registered_at || g.created_at || '';
        return {
          ...g,
          email,
          nickname,
          registered,
          registered_at: registered,
          banned: acc?.banned || false,
          ban_reason: acc?.ban_reason || '',
          authorized: acc?.authorized !== false,
        };
      }));

      res.json({ players: enriched, total, page, limit });
    } catch (e) {
      res.json({ players: [], total: 0, page: 1, limit: 50, error: e.message });
    }
  });

  app.get('/admin/api/players/:uid', requireAuth, async (req, res) => {
    try {
      const uid = req.params.uid;
      let found = null;
      if (guests.search) {
        const matches = await guests.search({ limit: 1, filter: String(uid) });
        found = matches.find(m => String(m.uid) === String(uid)) || null;
      }
      if (!found) {
        const maxUid = guests.currentMaxUid ? await guests.currentMaxUid() : 0;
        for (let i = 10000001; i <= Math.min(10000001 + 500, maxUid); i++) {
          const openId = `user-${i}`;
          try {
            const g = await guests.findByOpenId(openId);
            if (g && String(g.uid) === String(uid)) {
              found = g;
              break;
            }
          } catch (e) {}
        }
      }

      if (!found) return res.status(404).json({ error: 'Player not found' });

      const acc = accounts.findByOpenId ? await accounts.findByOpenId(found.open_id) : null;
      let gameAcc = null;
      try {
        if (guests.getGameAccountByOpenId) {
          gameAcc = await guests.getGameAccountByOpenId(found.open_id);
        }
      } catch (e) {}
      const nickname = (acc && acc.nickname) || (gameAcc && gameAcc.nickname) || found.dc_handle || '';
      res.json({
        player: {
          ...found,
          email: found.dc_email || found.email || '',
          nickname,
          registered: found.registered_at || found.created_at || '',
          banned: acc?.banned || false,
          ban_reason: acc?.ban_reason || '',
          authorized: acc?.authorized !== false,
        },
      });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/admin/api/players/:uid/ban', requireAuth, async (req, res) => {
    try {
      const uid = req.params.uid;
      const found = await findByUid(guests, uid);
      if (!found) return res.status(404).json({ error: 'Player not found' });
      const reason = (req.body && req.body.reason) || 'Banned by admin';
      const acc = accounts.setBan ? await accounts.setBan(found.open_id, { banned: true, ban_reason: reason, authorized: false }) : null;
      if (guests.clearTokens) await guests.clearTokens(found.open_id);
      res.json({ success: true, player: { ...found, ...acc } });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/admin/api/players/:uid/unban', requireAuth, async (req, res) => {
    try {
      const uid = req.params.uid;
      const found = await findByUid(guests, uid);
      if (!found) return res.status(404).json({ error: 'Player not found' });
      const acc = accounts.setBan ? await accounts.setBan(found.open_id, { banned: false, ban_reason: null, authorized: true }) : null;
      res.json({ success: true, player: { ...found, ...acc } });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/admin/api/players/:uid/kick', requireAuth, async (req, res) => {
    try {
      const uid = req.params.uid;
      const found = await findByUid(guests, uid);
      if (!found) return res.status(404).json({ error: 'Player not found' });
      if (guests.clearTokens) await guests.clearTokens(found.open_id);
      res.json({ success: true, message: 'Player kicked (session cleared)' });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // Modify Player In-Game Wallet Currency (Diamonds / Coins)
  app.post('/admin/api/players/:uid/currency', requireAuth, async (req, res) => {
    try {
      const uid = req.params.uid;
      const found = await findByUid(guests, uid);
      if (!found) return res.status(404).json({ error: 'Player not found' });

      const { currency = 'diamonds', amount = 0, action = 'add', reason = 'Admin Adjustment' } = req.body || {};
      const numAmount = parseInt(amount, 10);
      if (isNaN(numAmount) || numAmount <= 0) {
        return res.status(400).json({ error: 'Invalid amount' });
      }

      if (guests.pool) {
        const cType = currency.toLowerCase().includes('coin') || currency.toLowerCase().includes('gold') ? 'coins' : 'gems';
        if (action === 'add') {
          await guests.pool.query(
            `UPDATE public.accounts
             SET state = jsonb_set(
               jsonb_set(
                 COALESCE(state, '{}'::jsonb),
                 '{${cType}}',
                 to_jsonb(COALESCE((state->>'${cType}')::int, 0) + $1)
               ),
               '{wallet,${cType}}',
               to_jsonb(COALESCE((state->'wallet'->>'${cType}')::int, 0) + $1)
             )
             WHERE open_id = $2 OR account_id = $3`,
            [numAmount, found.open_id, Number(uid)]
          );
        } else if (action === 'remove') {
          await guests.pool.query(
            `UPDATE public.accounts
             SET state = jsonb_set(
               jsonb_set(
                 COALESCE(state, '{}'::jsonb),
                 '{${cType}}',
                 to_jsonb(GREATEST(0, COALESCE((state->>'${cType}')::int, 0) - $1))
               ),
               '{wallet,${cType}}',
               to_jsonb(GREATEST(0, COALESCE((state->'wallet'->>'${cType}')::int, 0) - $1))
             )
             WHERE open_id = $2 OR account_id = $3`,
            [numAmount, found.open_id, Number(uid)]
          );
        } else if (action === 'set') {
          await guests.pool.query(
            `UPDATE public.accounts
             SET state = jsonb_set(
               jsonb_set(
                 COALESCE(state, '{}'::jsonb),
                 '{${cType}}',
                 to_jsonb($1)
               ),
               '{wallet,${cType}}',
               to_jsonb($1)
             )
             WHERE open_id = $2 OR account_id = $3`,
            [numAmount, found.open_id, Number(uid)]
          );
        }
      }

      res.json({ success: true, message: `Successfully updated ${currency} for player ${uid} (${action} ${numAmount}).` });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // Modify Player In-Game Role (VIP, Streamer, GM)
  app.post('/admin/api/players/:uid/role', requireAuth, async (req, res) => {
    try {
      const uid = req.params.uid;
      const found = await findByUid(guests, uid);
      if (!found) return res.status(404).json({ error: 'Player not found' });

      const { role = 'vip' } = req.body || {};
      const roleMap = { user: 0, gm: 1, vip: 2, streamer: 4 };
      const roleBit = roleMap[role.toLowerCase()] ?? 0;

      if (guests.pool) {
        await guests.pool.query(
          `UPDATE auth.guests SET game_role = $1 WHERE open_id = $2 OR uid = $3`,
          [roleBit, found.open_id, Number(uid)]
        );
      }

      res.json({ success: true, message: `Player role set to ${role.toUpperCase()}` });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // ── Shop Orders ───────────────────────────────────────────────────
  app.get('/admin/api/shop/orders', requireAuth, async (req, res) => {
    try {
      if (!shop || typeof shop.listOrders !== 'function') {
        return res.json({ success: true, orders: [] });
      }
      const limit = Math.min(parseInt(req.query.limit) || 50, 200);
      const offset = parseInt(req.query.offset) || 0;
      const status = req.query.status || null;
      const playerId = req.query.playerId || null;

      const orders = await shop.listOrders({ limit, offset, status, playerId });
      res.json({ success: true, orders });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // ── Keys ──────────────────────────────────────────────────────────
  app.get('/admin/api/keys', requireAuth, async (req, res) => {
    try {
      const list = keys.listAll ? await keys.listAll() : [];
      res.json({ keys: list, total: list.length });
    } catch (e) {
      res.json({ keys: [], total: 0, error: e.message });
    }
  });

  app.post('/admin/api/keys/generate', requireAuth, async (req, res) => {
    try {
      const count = Math.min(parseInt(req.body.count) || 1, 50);
      const generated = [];
      for (let i = 0; i < count; i++) {
        const key = `EUXISS-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
        if (keys.insertKey) {
          await keys.insertKey({ key, status: 'unused', created_at: new Date().toISOString() });
        }
        generated.push(key);
      }
      res.json({ keys: generated, count: generated.length });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete('/admin/api/keys/delete-unused', requireAuth, async (req, res) => {
    try {
      let deleted = 0;
      if (keys.listAll && keys.deleteKey) {
        const list = await keys.listAll(10000);
        const unused = list.filter(k => k.status !== 'used');
        for (const k of unused) {
          await keys.deleteKey(k.key);
          deleted++;
        }
      }
      res.json({ success: true, deleted });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete('/admin/api/keys/:key', requireAuth, async (req, res) => {
    try {
      if (keys.deleteKey) {
        await keys.deleteKey(req.params.key);
        return res.json({ success: true });
      }
      res.status(400).json({ error: 'Delete not supported' });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // ── Logs ──────────────────────────────────────────────────────────
  app.get('/admin/api/logs/:service', requireAuth, (req, res) => {
    const { service } = req.params;
    const lines = Math.min(parseInt(req.query.lines) || 100, 500);
    const logs = getDockerLogs(service, lines);
    res.json({ logs, service, lines });
  });

  // ── Config ────────────────────────────────────────────────────────
  app.get('/admin/api/config', requireAuth, (req, res) => {
    try {
      // Build the visible config from the shared config object (loaded from env)
      // rather than requiring a config file that isn't present in the container.
      const safe = {
        nodeEnv: config.NODE_ENV,
        isProduction: config.isProduction,
        connectPort: config.CONNECT_PORT,
        loginPort: config.LOGIN_PORT,
        dbBackend: config.DB_BACKEND,
        pgSchema: config.PG_SCHEMA,
        appId: config.APP_ID,
        discordClientId: config.DISCORD_CLIENT_ID,
        discordRedirectUri: config.DISCORD_REDIRECT_URI,
        adminDiscordGuildId: config.ADMIN_DISCORD_GUILD_ID,
        adminDiscordRoleId: config.ADMIN_DISCORD_ROLE_ID,
      };
      res.json({ config: safe });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // ── Maintenance ───────────────────────────────────────────────────
  app.post('/admin/api/maintenance', requireAuth, (req, res) => {
    try {
      const { enabled, announcement } = req.body || {};
      const envPath = path.resolve(process.cwd(), '.env');
      let env = '';
      try { env = fs.readFileSync(envPath, 'utf8'); } catch (e) {}

      if (enabled !== undefined) {
        env = env.replace(/MAINTENANCE_ENABLED=.*/g, '');
        env += `\nMAINTENANCE_ENABLED=${enabled ? 'true' : 'false'}`;
      }
      if (announcement !== undefined) {
        env = env.replace(/MAINTENANCE_ANNOUNCEMENT=.*/g, '');
        env += `\nMAINTENANCE_ANNOUNCEMENT="${announcement}"`;
      }

      fs.writeFileSync(envPath, env.trim() + '\n');
      res.json({ success: true, message: 'Maintenance settings updated. Restart services to apply.' });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // ── Audit ─────────────────────────────────────────────────────────
  app.get('/admin/api/audit', requireAuth, (req, res) => {
    const lines = parseInt(req.query.lines) || 50;
    const logs = getDockerLogs('auth-login', lines);
    const authLogs = logs.split('\n').filter(l => l.includes('admin') || l.includes('login') || l.includes('register'));
    res.json({ entries: authLogs.slice(-lines) });
  });

  // ── Reward Codes Management ───────────────────────────────────────
  function generateRandomCode(prefix = 'FFS7') {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    const parts = [prefix || 'FFS7'];
    for (let s = 0; s < 3; s++) {
      let segment = '';
      for (let i = 0; i < 4; i++) {
        segment += chars.charAt(crypto.randomInt(0, chars.length));
      }
      parts.push(segment);
    }
    return parts.join('-');
  }

  // List reward codes
  app.get('/admin/api/rewards', requireAuth, async (req, res) => {
    try {
      if (!redeem || typeof redeem.listCodes !== 'function') {
        return res.status(200).json({ success: true, codes: [] });
      }
      const limit = Math.min(parseInt(req.query.limit) || 50, 200);
      const offset = parseInt(req.query.offset) || 0;
      const filter = req.query.filter || null;

      const codes = await redeem.listCodes({ limit, offset, filter });
      res.json({ success: true, codes });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // Create single reward code
  app.post('/admin/api/rewards', requireAuth, async (req, res) => {
    try {
      if (!redeem || typeof redeem.createCode !== 'function') {
        return res.status(500).json({ success: false, error: 'Redeem system unavailable' });
      }
      const { code, rewardType, rewardAmount, maxUses, expiresAt } = req.body || {};
      if (!code || !rewardType) {
        return res.status(400).json({ success: false, error: 'Code and rewardType are required' });
      }

      const created = await redeem.createCode({
        code: code.trim().toUpperCase(),
        rewardType,
        rewardAmount: parseInt(rewardAmount) || 1,
        maxUses: parseInt(maxUses) || 1,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        createdBy: 'admin',
      });

      res.status(201).json({ success: true, code: created });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // Bulk generate cryptographically secure reward codes
  app.post('/admin/api/rewards/generate', requireAuth, async (req, res) => {
    try {
      if (!redeem || typeof redeem.createCode !== 'function') {
        return res.status(500).json({ success: false, error: 'Redeem system unavailable' });
      }

      const { count = 1, prefix = 'FFS7', rewardType = 'diamonds', rewardAmount = 100, maxUses = 1, expiresAt = null } = req.body || {};
      const safeCount = Math.min(Math.max(parseInt(count) || 1, 1), 1000);

      const generated = [];
      for (let i = 0; i < safeCount; i++) {
        const code = generateRandomCode(prefix);
        try {
          const doc = await redeem.createCode({
            code,
            rewardType,
            rewardAmount: parseInt(rewardAmount) || 1,
            maxUses: parseInt(maxUses) || 1,
            expiresAt: expiresAt ? new Date(expiresAt) : null,
            createdBy: 'admin_bulk',
          });
          generated.push(doc);
        } catch (err) {
          // Skip collision and retry
        }
      }

      res.status(201).json({
        success: true,
        count: generated.length,
        codes: generated,
      });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // Toggle reward code active status
  app.patch('/admin/api/rewards/:code/status', requireAuth, async (req, res) => {
    try {
      const code = req.params.code.trim().toUpperCase();
      const { isActive } = req.body || {};
      if (guests.pool) {
        await guests.pool.query(
          `UPDATE auth.redeem_codes SET is_active = $1 WHERE code = $2`,
          [isActive !== false, code]
        );
      }
      res.json({ success: true, code, isActive });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // Delete reward code
  app.delete('/admin/api/rewards/:code', requireAuth, async (req, res) => {
    try {
      const code = req.params.code.trim().toUpperCase();
      if (guests.pool) {
        await guests.pool.query(
          `DELETE FROM auth.redeem_codes WHERE code = $1`,
          [code]
        );
      }
      res.json({ success: true, message: `Reward code ${code} deleted.` });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // Get all reward redemption history
  app.get('/admin/api/rewards/redemptions', requireAuth, async (req, res) => {
    try {
      if (!guests.pool) return res.json({ success: true, redemptions: [] });
      const limit = Math.min(parseInt(req.query.limit) || 50, 200);
      const offset = parseInt(req.query.offset) || 0;
      const { rows } = await guests.pool.query(
        `SELECT id, code, open_id, uid, reward_type, reward_amount, ip, redeemed_at 
         FROM auth.redeem_history 
         ORDER BY redeemed_at DESC 
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      res.json({ success: true, redemptions: rows });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });
};

module.exports.createAdminSession = createSession;
