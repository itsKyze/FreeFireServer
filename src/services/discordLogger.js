'use strict';

/**
 * Discord Security & Operational Event Logger
 * Non-blocking, priority-queued delivery to Discord Webhooks.
 */

const http = require('http');
const https = require('https');
const logger = require('../logger');

const SENSITIVE_KEYS = new Set([
  'token',
  'access_token',
  'refresh_token',
  'login_token',
  'password',
  'secret',
  'client_secret',
  'authorization',
  'cookie',
  'webhook',
  'private_key',
  'mtp_detail',
  'lib_token'
]);

function redact(obj) {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'string') {
    if (obj.length > 500) return obj.substring(0, 500) + '...[truncated]';
    return obj;
  }
  if (typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map((item) => redact(item));
  }

  const cleaned = {};
  for (const [key, val] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      cleaned[key] = '[REDACTED]';
    } else {
      cleaned[key] = redact(val);
    }
  }
  return cleaned;
}

class DiscordLogger {
  constructor() {
    this.webhookUrl = process.env.DISCORD_SECURITY_WEBHOOK_URL || '';
    this.enabled = process.env.DISCORD_LOGGING_ENABLED !== 'false' && !!this.webhookUrl;
    this.queue = [];
    this.isProcessing = false;
    this.maxQueueSize = 1000;
  }

  logEvent(event) {
    if (!this.enabled && !process.env.DISCORD_SECURITY_WEBHOOK_URL) return;
    this.webhookUrl = process.env.DISCORD_SECURITY_WEBHOOK_URL || '';
    if (!this.webhookUrl) return;

    const payload = {
      event_type: event.event_type || 'GENERAL_EVENT',
      severity: event.severity || 'INFO',
      account_id: event.account_id || 0,
      nickname: event.nickname || 'Unknown',
      region: event.region || 'DEFAULT',
      server: event.server || 'gateway-1',
      details: redact(event.details || {}),
      timestamp: new Date().toISOString()
    };

    if (this.queue.length >= this.maxQueueSize) {
      this.queue.shift(); // Evict oldest item on overflow
    }

    this.queue.push(payload);
    this.processQueue();
  }

  logPlayerJoin(accountId, nickname, region) {
    this.logEvent({
      event_type: 'PLAYER_JOIN',
      severity: 'LOW',
      account_id: accountId,
      nickname,
      region,
      details: { action: 'Connected to gateway' }
    });
  }

  logPlayerLeave(accountId, nickname, reason = 'disconnect') {
    this.logEvent({
      event_type: 'PLAYER_LEAVE',
      severity: 'LOW',
      account_id: accountId,
      nickname,
      details: { reason }
    });
  }

  logPlayerReconnect(accountId, nickname, downtimeSec) {
    this.logEvent({
      event_type: 'PLAYER_RECONNECT',
      severity: 'MEDIUM',
      account_id: accountId,
      nickname,
      details: { downtime_seconds: downtimeSec, session_restored: true }
    });
  }

  logKick(accountId, nickname, reason) {
    this.logEvent({
      event_type: 'PLAYER_KICK',
      severity: 'HIGH',
      account_id: accountId,
      nickname,
      details: { reason }
    });
  }

  logBan(accountId, nickname, reason) {
    this.logEvent({
      event_type: 'PLAYER_BAN',
      severity: 'CRITICAL',
      account_id: accountId,
      nickname,
      details: { reason }
    });
  }

  logCheatDetection(accountId, nickname, detectionType, evidence) {
    this.logEvent({
      event_type: 'CHEAT_DETECTION',
      severity: 'CRITICAL',
      account_id: accountId,
      nickname,
      details: {
        detection: detectionType,
        evidence: redact(evidence)
      }
    });
  }

  buildEmbed(item) {
    let color = 0x3498DB; // Blue
    let icon = 'ℹ️';

    switch (item.severity) {
      case 'CRITICAL':
        color = 0xE74C3C; // Red
        icon = '🚨';
        break;
      case 'HIGH':
        color = 0xE67E22; // Orange
        icon = '⚠️';
        break;
      case 'MEDIUM':
        color = 0xF1C40F; // Yellow
        icon = '🔄';
        break;
      case 'LOW':
        color = 0x2ECC71; // Green
        icon = '🟢';
        break;
    }

    const fields = [
      { name: 'Player ID', value: String(item.account_id), inline: true },
      { name: 'Nickname', value: String(item.nickname), inline: true },
      { name: 'Region', value: String(item.region), inline: true }
    ];

    if (item.details && Object.keys(item.details).length > 0) {
      fields.push({
        name: 'Details',
        value: `\`\`\`json\n${JSON.stringify(item.details, null, 2).substring(0, 1000)}\n\`\`\``,
        inline: false
      });
    }

    return {
      username: 'Game Security & Monitoring',
      embeds: [
        {
          title: `${icon} [${item.severity}] ${item.event_type}`,
          color,
          fields,
          footer: { text: `Server: ${item.server}` },
          timestamp: item.timestamp
        }
      ]
    };
  }

  async processQueue() {
    if (this.isProcessing || this.queue.length === 0) return;
    this.isProcessing = true;

    while (this.queue.length > 0) {
      const item = this.queue[0];
      const embed = this.buildEmbed(item);
      const success = await this.sendWebhook(embed);

      if (success) {
        this.queue.shift(); // Successfully sent
      } else {
        // Retry after delay
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }

    this.isProcessing = false;
  }

  sendWebhook(payload) {
    return new Promise((resolve) => {
      if (!this.webhookUrl) return resolve(true);

      const urlObj = new URL(this.webhookUrl);
      const body = JSON.stringify(payload);
      const transport = urlObj.protocol === 'https:' ? https : http;

      const req = transport.request(
        urlObj,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(body)
          },
          timeout: 5000
        },
        (res) => {
          if (res.statusCode === 429) {
            const retryAfter = Number(res.headers['retry-after'] || 2) * 1000;
            logger.warn(`[discord] Rate limited. Retrying after ${retryAfter}ms`);
            setTimeout(() => resolve(false), retryAfter);
            return;
          }

          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(true);
          } else {
            logger.warn(`[discord] Webhook HTTP ${res.statusCode}`);
            resolve(true); // Don't block queue on non-429 4xx/5xx
          }
        }
      );

      req.on('error', (err) => {
        logger.warn(`[discord] Webhook network error: ${err.message}`);
        resolve(false);
      });

      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });

      req.write(body);
      req.end();
    });
  }
}

const discordLogger = new DiscordLogger();
module.exports = discordLogger;
