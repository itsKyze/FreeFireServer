'use strict';

const https = require('https');
const http = require('http');
const config = require('./config');
const { logger } = require('./logger');

/**
 * Sends a raw Discord Webhook payload.
 * Safe and non-blocking — never throws or halts callers.
 */
function sendDiscordWebhook(url, payload) {
  if (!url || typeof url !== 'string' || !url.startsWith('http')) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    try {
      const data = JSON.stringify(payload);
      const parsedUrl = new URL(url);
      const transport = parsedUrl.protocol === 'https:' ? https : http;

      const req = transport.request(
        parsedUrl,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data),
          },
          timeout: 5000,
        },
        (res) => {
          res.resume(); // drain response
          resolve();
        }
      );

      req.on('error', (err) => {
        logger.warn({ err: err.message, url: parsedUrl.hostname }, 'failed to dispatch discord webhook');
        resolve();
      });

      req.on('timeout', () => {
        req.destroy();
        resolve();
      });

      req.write(data);
      req.end();
    } catch (err) {
      logger.warn({ err: err.message }, 'unexpected discord webhook error');
      resolve();
    }
  });
}

// Color palettes for Discord embeds
const COLORS = {
  SUCCESS: 0x22c55e, // Green
  INFO: 0x3b82f6,    // Blue
  WARNING: 0xf59e0b, // Yellow/Orange
  DANGER: 0xef4444,  // Red
  PURPLE: 0x8b5cf6,  // Purple
  GOLD: 0xeab308,    // Gold
};

const webhookNotifier = {
  /**
   * Dispatches a webhook notification when a new player registers.
   */
  notifyUserRegistered({ openId, uid, email, dcHandle, ip }) {
    const fields = [
      { name: 'UID', value: `\`${uid}\``, inline: true },
      { name: 'Open ID', value: `\`${openId ? openId.substring(0, 16) + '...' : 'N/A'}\``, inline: true },
    ];
    if (dcHandle) fields.push({ name: 'Discord', value: dcHandle, inline: true });
    if (email) fields.push({ name: 'Email', value: email, inline: true });
    if (ip) fields.push({ name: 'IP', value: `\`${ip}\``, inline: true });

    return sendDiscordWebhook(config.DISCORD_WEBHOOK_URL, {
      username: 'Euxiss Auth Bot',
      avatar_url: 'https://cdn.discordapp.com/embed/avatars/0.png',
      embeds: [
        {
          title: '🎉 New Player Registered',
          color: COLORS.SUCCESS,
          fields,
          timestamp: new Date().toISOString(),
          footer: { text: 'FreeFire Auth Server' },
        },
      ],
    });
  },

  /**
   * Dispatches a notification when a key is consumed for registration.
   */
  notifyKeyConsumed({ key, openId, uid, ip }) {
    return sendDiscordWebhook(config.DISCORD_WEBHOOK_URL, {
      username: 'Euxiss Auth Bot',
      embeds: [
        {
          title: '🔑 Registration Key Consumed',
          color: COLORS.PURPLE,
          fields: [
            { name: 'Key', value: `\`${key}\``, inline: true },
            { name: 'UID', value: `\`${uid}\``, inline: true },
            { name: 'IP', value: `\`${ip || 'Unknown'}\``, inline: true },
          ],
          timestamp: new Date().toISOString(),
          footer: { text: 'FreeFire Key Flow' },
        },
      ],
    });
  },

  /**
   * Dispatches a notification when a redeem gift code is used.
   */
  notifyRedeemCodeUsed({ code, openId, uid, rewardType, rewardAmount, ip }) {
    return sendDiscordWebhook(config.DISCORD_WEBHOOK_URL, {
      username: 'Euxiss Auth Bot',
      embeds: [
        {
          title: '🎁 Gift Code Redeemed',
          color: COLORS.GOLD,
          fields: [
            { name: 'Code', value: `\`${code}\``, inline: true },
            { name: 'Player UID', value: `\`${uid}\``, inline: true },
            { name: 'Reward', value: `**${rewardAmount}x ${rewardType}**`, inline: true },
            { name: 'IP', value: `\`${ip || 'Unknown'}\``, inline: true },
          ],
          timestamp: new Date().toISOString(),
          footer: { text: 'Redeem Code System' },
        },
      ],
    });
  },

  /**
   * Dispatches a security / account lockout alert.
   */
  notifySecurityAlert({ event, details, ip, level = 'WARNING' }) {
    const color = level === 'DANGER' ? COLORS.DANGER : COLORS.WARNING;
    const url = config.SECURITY_WEBHOOK_URL || config.DISCORD_WEBHOOK_URL;

    return sendDiscordWebhook(url, {
      username: 'Euxiss Security Guard',
      embeds: [
        {
          title: `🛡️ Security Alert: ${event}`,
          color,
          description: typeof details === 'string' ? details : JSON.stringify(details, null, 2),
          fields: ip ? [{ name: 'Source IP', value: `\`${ip}\``, inline: true }] : [],
          timestamp: new Date().toISOString(),
          footer: { text: 'Security Incident Logger' },
        },
      ],
    });
  },

  /**
   * Dispatches a ban / unban moderation notification.
   */
  notifyModeration({ action, openId, uid, nickname, reason, admin }) {
    const isBan = action.toLowerCase().includes('ban') && !action.toLowerCase().includes('unban');
    return sendDiscordWebhook(config.SECURITY_WEBHOOK_URL || config.DISCORD_WEBHOOK_URL, {
      username: 'Euxiss Moderation',
      embeds: [
        {
          title: isBan ? '🔨 Player Banned' : '🔓 Player Unbanned',
          color: isBan ? COLORS.DANGER : COLORS.SUCCESS,
          fields: [
            { name: 'UID', value: `\`${uid || 'N/A'}\``, inline: true },
            { name: 'Nickname', value: nickname || 'Unknown', inline: true },
            { name: 'Reason', value: reason || 'None provided', inline: false },
            { name: 'Moderator', value: admin || 'System', inline: true },
          ],
          timestamp: new Date().toISOString(),
          footer: { text: 'Euxiss Moderation Log' },
        },
      ],
    });
  },
};

module.exports = {
  sendDiscordWebhook,
  webhookNotifier,
};
