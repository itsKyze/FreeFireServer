'use strict';

// Load .env from process.cwd() before we touch process.env.
// Both services are launched from the reimplementation/ workspace root, so
// this resolves to reimplementation/.env when a local .env exists.
require('dotenv').config();

// Storage backend selector — mirrors the game server (src/db/repo): when a
// PostgreSQL URL is present we use it, otherwise we fall back to the original
// MongoDB store. DATABASE_URL is the same env var the rest of the stack reads,
// so pointing both at one Postgres "just works" (auth tables live in their own
// schema — see AUTH_PG_SCHEMA — so they never collide with the game's
// public.accounts).
const DATABASE_URL = process.env.DATABASE_URL || process.env.DB_URL || '';
const DB_BACKEND = DATABASE_URL ? 'pg' : 'mongo';

// Base requirements common to BOTH backends. MONGO_URI/DB_NAME are only required
// on the Mongo path (added conditionally below).
const REQUIRED = [
  'APP_ID',
  'APP_SECRET',
  'DISCORD_CLIENT_ID',
  'DISCORD_CLIENT_SECRET',
  'DISCORD_REDIRECT_URI',
  'OAUTH_STATE_SECRET',
];
if (DB_BACKEND === 'mongo') {
  REQUIRED.push('MONGO_URI', 'DB_NAME');
}

function fatal(msg) {
  // We deliberately write to stderr directly here because the logger has not
  // been constructed yet at the point config validation runs.
  process.stderr.write(`[config] fatal: ${msg}\n`);
  process.exit(1);
}

function readNumber(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    fatal(`${name} must be an integer, got: ${raw}`);
  }
  return n;
}

function readBool(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  return raw.toLowerCase() === 'true' || raw === '1';
}

for (const name of REQUIRED) {
  if (!process.env[name] || process.env[name].trim() === '') {
    fatal(`required environment variable is missing: ${name}`);
  }
}

// Validate the Discord redirect URI is a well-formed absolute URL so services
// can extract its path when mounting the callback route.
let discordCallbackPath;
try {
  discordCallbackPath = new URL(process.env.DISCORD_REDIRECT_URI).pathname;
  if (!discordCallbackPath || discordCallbackPath === '/') {
    fatal(`DISCORD_REDIRECT_URI must contain a path component, got: ${process.env.DISCORD_REDIRECT_URI}`);
  }
} catch (err) {
  fatal(`DISCORD_REDIRECT_URI is not a valid URL: ${err.message}`);
}

const config = Object.freeze({
  NODE_ENV: process.env.NODE_ENV || 'development',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  TRUST_PROXY: readBool('TRUST_PROXY', false),

  CONNECT_PORT: readNumber('CONNECT_PORT', 5000),
  LOGIN_PORT: readNumber('AUTH_LOGIN_PORT', readNumber('LOGIN_PORT', 25565)),

  // --- storage ------------------------------------------------------------
  DB_BACKEND,                 // 'pg' | 'mongo'
  DATABASE_URL,               // PostgreSQL connection string ('' on the Mongo path)
  // All auth tables live in a dedicated Postgres schema so they never clash
  // with the game server's public.accounts (same table name, different shape).
  PG_SCHEMA: process.env.AUTH_PG_SCHEMA || 'auth',
  // How often the Postgres pairings sweeper deletes expired rows (Mongo does
  // this with a TTL index; Postgres has none, so we sweep on a timer).
  PAIRING_SWEEP_INTERVAL_MS: readNumber('AUTH_PAIRING_SWEEP_MS', 60_000),

  MONGO_URI: process.env.MONGO_URI,
  DB_NAME: process.env.DB_NAME,

  APP_ID: process.env.APP_ID,
  APP_SECRET: process.env.APP_SECRET,

  DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID,
  DISCORD_CLIENT_SECRET: process.env.DISCORD_CLIENT_SECRET,
  DISCORD_REDIRECT_URI: process.env.DISCORD_REDIRECT_URI,
  DISCORD_CALLBACK_PATH: discordCallbackPath,
  // Bot token used to read a guild member's roles when verifying admin access.
  DISCORD_BOT_TOKEN: process.env.DISCORD_BOT_TOKEN || '',

  // --- admin panel (Discord role gate) -----------------------------------
  // Only Discord users holding ADMIN_DISCORD_ROLE_ID inside
  // ADMIN_DISCORD_GUILD_ID may sign in to /admin. Empty role => the gate is
  // OFF and any verified Discord user can reach the panel.
  ADMIN_DISCORD_GUILD_ID: process.env.ADMIN_DISCORD_GUILD_ID || '',
  ADMIN_DISCORD_ROLE_ID: process.env.ADMIN_DISCORD_ROLE_ID || '',

  OAUTH_STATE_SECRET: process.env.OAUTH_STATE_SECRET,

  // After a /keys Discord OAuth completes, the handoff page sends the user to
  // this blog URL first; they then return to /keys?key=... to collect the key.
  KEYS_BLOG_URL: process.env.KEYS_BLOG_URL || 'https://alpharede.com/',
  // If set, the keys Discord callback redirects through this monetised shortened
  // link (e.g. an alpharede.com link) instead of the handoff page. The link's
  // destination must point to the /keys page on this auth domain; the key itself
  // travels in a signed cookie so it survives the redirect hop.
  KEYS_ALPHAREDE_LINK: process.env.KEYS_ALPHAREDE_LINK || '',
  // Minimum duration (seconds) required before verifying the completion of the blog/shortener
  KEYS_MIN_VERIFY_SECONDS: readNumber('KEYS_MIN_VERIFY_SECONDS', 15),

  // Email service (Resend)
  RESEND_API_KEY: process.env.RESEND_API_KEY || '',
  EMAIL_FROM: process.env.EMAIL_FROM || 'PROJECT EUXISS <noreply@11-eleven.xyz>',

  // Discord Webhooks for alerts & security audit notifications
  DISCORD_WEBHOOK_URL: process.env.DISCORD_WEBHOOK_URL || '',
  SECURITY_WEBHOOK_URL: process.env.SECURITY_WEBHOOK_URL || process.env.DISCORD_WEBHOOK_URL || '',

  // Cloudflare Turnstile bot protection (optional)
  TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY || '',

  // Security & Account Lockout
  MAX_FAILED_LOGIN_ATTEMPTS: readNumber('MAX_FAILED_LOGIN_ATTEMPTS', 5),
  ACCOUNT_LOCKOUT_MINUTES: readNumber('ACCOUNT_LOCKOUT_MINUTES', 15),

  isProduction: (process.env.NODE_ENV || 'development') === 'production',
});

module.exports = config;
