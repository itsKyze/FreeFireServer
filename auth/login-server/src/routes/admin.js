'use strict';

const { execSync, exec } = require('child_process');
const os = require('os');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'euxiss-admin-2024';
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const sessions = new Map();

function createSession() {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { created: Date.now() });
  return token;
}

function requireAuth(req, res, next) {
  const token = req.headers['x-admin-token'] || req.query.token;
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  const session = sessions.get(token);
  if (Date.now() - session.created > 24 * 60 * 60 * 1000) {
    sessions.delete(token);
    return res.status(401).json({ error: 'session expired' });
  }
  next();
}

function safeExec(cmd, opts = {}) {
  try {
    return execSync(cmd, { encoding: 'utf8', timeout: 15000, ...opts }).trim();
  } catch (e) {
    return e.stdout ? e.stdout.trim() : '';
  }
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

function getServiceStats(services) {
  const stats = [];
  for (const svc of services) {
    if (!svc.running) {
      stats.push({ name: svc.name, running: false, pid: '-', cpu: 0, memory: 0, uptime: '-', restarts: 0, port: '-' });
      continue;
    }
    try {
      const inspect = safeExec(`docker inspect ${svc.name} --format '{{.State.Pid}}' 2>/dev/null`);
      const pid = inspect || '-';
      let cpu = 0, mem = 0;
      try {
        const cstats = safeExec(`docker stats ${svc.name} --no-stream --format '{{.CPUPressure}}|{{.MemUsage}}' 2>/dev/null`);
        const [cpuStr, memStr] = cstats.split('|');
        if (cpuStr) cpu = parseFloat(cpuStr) || 0;
        if (memStr) {
          const match = memStr.match(/([\d.]+)\s*(MiB|GiB|KB|MB|GB)/i);
          if (match) {
            mem = parseFloat(match[1]);
            if (match[2].toLowerCase().startsWith('gi')) mem *= 1024;
          }
        }
      } catch (e) {}

      let restarts = 0;
      try {
        const r = safeExec(`docker inspect ${svc.name} --format '{{.RestartCount}}' 2>/dev/null`);
        restarts = parseInt(r) || 0;
      } catch (e) {}

      let uptime = '-';
      try {
        const started = safeExec(`docker inspect ${svc.name} --format '{{.State.StartedAt}}' 2>/dev/null`);
        if (started) {
          const diff = Date.now() - new Date(started).getTime();
          const hours = Math.floor(diff / 3600000);
          const mins = Math.floor((diff % 3600000) / 60000);
          uptime = `${hours}h ${mins}m`;
        }
      } catch (e) {}

      let port = '-';
      try {
        const pi = safeExec(`docker inspect ${svc.name} --format '{{range \$p, \$conf := .NetworkSettings.Ports}}{{\$p}} {{end}}' 2>/dev/null`);
        port = pi || '-';
      } catch (e) {}

      stats.push({ name: svc.name, running: true, pid, cpu: Math.round(cpu * 10) / 10, memory: Math.round(mem * 10) / 10, uptime, restarts, port });
    } catch (e) {
      stats.push({ name: svc.name, running: true, pid: '-', cpu: 0, memory: 0, uptime: '-', restarts: 0, port: '-' });
    }
  }
  return stats;
}

function getRedisInfo() {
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
  return safeExec(`docker compose logs ${service} --tail=${lines} --no-color 2>/dev/null || docker-compose logs ${service} --tail=${lines} --no-color 2>/dev/null`);
}

module.exports = function registerAdminRoutes(app, { guests, accounts, keys }) {
  // ── Auth ──────────────────────────────────────────────────────────
  app.post('/admin/api/login', (req, res) => {
    const { password } = req.body || {};
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Invalid password' });
    }
    const token = createSession();
    res.json({ token });
  });

  app.get('/admin/api/verify', requireAuth, (req, res) => {
    res.json({ valid: true });
  });

  // ── System Stats ──────────────────────────────────────────────────
  app.get('/admin/api/stats', requireAuth, (req, res) => {
    const system = getSystemStats();
    const dockerServices = getDockerServices();
    const redis = getRedisInfo();
    const serviceStats = getServiceStats(dockerServices);
    res.json({ system, services: serviceStats, redis, online: redis.connected });
  });

  // ── Services ──────────────────────────────────────────────────────
  app.get('/admin/api/services', requireAuth, (req, res) => {
    const dockerServices = getDockerServices();
    const stats = getServiceStats(dockerServices);
    res.json({ services: stats });
  });

  app.post('/admin/api/services/:name/restart', requireAuth, (req, res) => {
    const { name } = req.params;
    exec(`docker compose restart ${name} 2>/dev/null || docker-compose restart ${name} 2>/dev/null`, { timeout: 30000 }, (err, stdout, stderr) => {
      if (err) return res.status(500).json({ error: stderr || err.message });
      res.json({ success: true, message: `${name} restarting...` });
    });
  });

  app.post('/admin/api/services/:name/stop', requireAuth, (req, res) => {
    const { name } = req.params;
    exec(`docker compose stop ${name} 2>/dev/null || docker-compose stop ${name} 2>/dev/null`, { timeout: 30000 }, (err, stdout, stderr) => {
      if (err) return res.status(500).json({ error: stderr || err.message });
      res.json({ success: true, message: `${name} stopped` });
    });
  });

  app.post('/admin/api/services/:name/start', requireAuth, (req, res) => {
    const { name } = req.params;
    exec(`docker compose start ${name} 2>/dev/null || docker-compose start ${name} 2>/dev/null`, { timeout: 30000 }, (err, stdout, stderr) => {
      if (err) return res.status(500).json({ error: stderr || err.message });
      res.json({ success: true, message: `${name} started` });
    });
  });

  app.post('/admin/api/restart-all', requireAuth, (req, res) => {
    exec('docker compose restart 2>/dev/null || docker-compose restart 2>/dev/null', { timeout: 60000 }, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, message: 'All services restarting...' });
    });
  });

  app.post('/admin/api/stop-all', requireAuth, (req, res) => {
    exec('docker compose stop 2>/dev/null || docker-compose stop 2>/dev/null', { timeout: 60000 }, (err) => {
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

      if (guests.findByEmail && search) {
        let results = [];
        const byEmail = await guests.findByEmail(search);
        if (byEmail) results.push(byEmail);
        if (results.length === 0) {
          const byDcId = await guests.findByDcId(search);
          if (byDcId) results.push(byDcId);
        }
        const enriched = await Promise.all(results.map(async (g) => {
          const acc = accounts.findByOpenId ? await accounts.findByOpenId(g.open_id) : null;
          return { ...g, nickname: acc?.nickname, banned: acc?.banned, authorized: acc?.authorized };
        }));
        return res.json({ players: enriched, total: enriched.length, page, limit });
      }

      let rows = [];
      let total = 0;
      if (guests.search) {
        rows = await guests.search({ offset, limit });
        total = guests.count ? await guests.count() : rows.length;
      } else {
        total = guests.currentMaxUid ? await guests.currentMaxUid() : 0;
      }

      res.json({ players: rows, total, page, limit });
    } catch (e) {
      res.json({ players: [], total: 0, page: 1, limit: 50, error: e.message });
    }
  });

  app.get('/admin/api/players/:uid', requireAuth, async (req, res) => {
    try {
      const uid = req.params.uid;
      const allGuests = [];
      const maxUid = guests.currentMaxUid ? await guests.currentMaxUid() : 0;

      let found = null;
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

      if (!found) return res.status(404).json({ error: 'Player not found' });

      const acc = accounts.findByOpenId ? await accounts.findByOpenId(found.open_id) : null;
      res.json({ player: { ...found, nickname: acc?.nickname, banned: acc?.banned, ban_reason: acc?.ban_reason, authorized: acc?.authorized } });
    } catch (e) {
      res.status(500).json({ error: e.message });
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
      const config = require('../../../config/default');
      const safe = { ...config };
      delete safe.security;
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
};
