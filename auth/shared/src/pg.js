'use strict';

// PostgreSQL backend for the auth server. The Mongo path (mongo.js) is kept as a
// fallback; this file is only used when DATABASE_URL is set (config.DB_BACKEND ===
// 'pg'). It mirrors mongo.js's connect / ensureSchema / close surface so the
// bootstraps stay backend-agnostic (see store.js).
//
// All three tables live in a dedicated schema (config.PG_SCHEMA, default `auth`)
// so they never collide with the game server's public.accounts, which has the
// same name but a different shape. The repositories (repositories/*.pg.js) read
// the schema from the handle returned by connect().

const { Pool } = require('pg');
const config = require('./config');
const { logger } = require('./logger');

let pool = null;
let sweeper = null;

// The schema name is an operator-controlled config value, but it is interpolated
// into DDL/DML unquoted, so validate it defensively (belt-and-braces: reject
// anything that isn't a plain SQL identifier).
function safeSchema() {
  const s = config.PG_SCHEMA;
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(s)) {
    throw new Error(`invalid AUTH_PG_SCHEMA '${s}' (must be a plain SQL identifier)`);
  }
  return s;
}

async function connect() {
  if (pool) return { pool, schema: safeSchema() };
  const schema = safeSchema();
  pool = new Pool({
    connectionString: config.DATABASE_URL,
    max: 20,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
  pool.on('error', (err) => logger.error({ err }, 'pg pool error'));
  // Fail fast if the DB is unreachable, matching mongo.connect()'s behaviour.
  const client = await pool.connect();
  client.release();
  return { pool, schema };
}

// Create the schema, tables and indexes if they do not already exist. Idempotent,
// so every service can call it on boot (mirrors mongo.ensureIndexes).
async function ensureSchema() {
  const { pool: p, schema } = await connect();
  await p.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);

  // guests: the identity records. `access_token` doubles as the game client's
  // login_token. uid is BIGINT (node-postgres returns it as a string, matching
  // the Mongo store which kept uid as a string). The numeric token-expiry columns
  // are BIGINT unix-seconds; the repo coerces them back to JS numbers on read.
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.guests (
      open_id        TEXT PRIMARY KEY,
      uid            BIGINT UNIQUE NOT NULL,
      dc_id          TEXT UNIQUE,
      dc_handle      TEXT,
      dc_email       TEXT,
      password_hash  TEXT,
      renovation     BOOLEAN NOT NULL DEFAULT FALSE,
      access_token   TEXT,
      refresh_token  TEXT,
      access_expiry  BIGINT,
      refresh_expiry BIGINT,
      create_time    BIGINT,
      last_login     TEXT,
      last_ip        TEXT,
      registered_at  TEXT,
      registered_ip  TEXT,
      renovated_at   TEXT,
      renovated_ip   TEXT,
      platform       INTEGER
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS guests_access_token_idx ON ${schema}.guests (access_token)`);
  await p.query(`CREATE INDEX IF NOT EXISTS guests_refresh_token_idx ON ${schema}.guests (refresh_token)`);

  // Migrate: add password_hash column if missing (table may exist from before
  // email+password login was added).
  await p.query(`ALTER TABLE ${schema}.guests ADD COLUMN IF NOT EXISTS password_hash TEXT`);
  await p.query(`CREATE INDEX IF NOT EXISTS guests_dc_email_idx ON ${schema}.guests (dc_email)`);

  // Migrate: add platform column if missing (table may exist from before the
  // login-method-icon fix was added). Tracks which SDK platform number
  // (Garena/Facebook/Google/...) a player last authenticated with, so
  // /oauth/token/inspect can report their real account icon instead of a
  // hardcoded value.
  await p.query(`ALTER TABLE ${schema}.guests ADD COLUMN IF NOT EXISTS platform INTEGER`);

  // Migrate: add game_role column. Bitmask from the proto Role enum written
  // by the auth server so the game server can grant Discord-admin players a
  // powerful in-game role (GM, STREAMER, etc.) at login time.
  await p.query(`ALTER TABLE ${schema}.guests ADD COLUMN IF NOT EXISTS game_role INTEGER DEFAULT 0`);

  // accounts: game-facing data + moderation flags. The game server reads
  // `banned`/`authorized` here to gate login (see src/db/authStore.js). `uid` is
  // indexed but NOT unique: it's keyed by open_id everywhere, and the source
  // (Mongo, game-written) can hold the same uid under two open_ids as mixed
  // string/number types that a BIGINT column would otherwise reject on migrate.
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.accounts (
      open_id        TEXT PRIMARY KEY,
      uid            BIGINT,
      nickname       TEXT,
      banned         BOOLEAN NOT NULL DEFAULT FALSE,
      ban_reason     TEXT,
      authorized     BOOLEAN NOT NULL DEFAULT TRUE,
      under_analysis BOOLEAN NOT NULL DEFAULT FALSE,
      created_at     TEXT
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS accounts_uid_idx ON ${schema}.accounts (uid)`);

  // pairings: short-lived OAuth bridges. Mongo auto-expired these with a TTL
  // index; Postgres has none, so reads filter on expires_at and a sweeper deletes
  // stale rows (startPairingSweeper).
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.pairings (
      pair_id      TEXT PRIMARY KEY,
      redirect_uri TEXT,
      status       TEXT NOT NULL,
      redirect_url TEXT,
      error        TEXT,
      created_at   TIMESTAMPTZ NOT NULL,
      expires_at   TIMESTAMPTZ NOT NULL
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS pairings_expires_at_idx ON ${schema}.pairings (expires_at)`);

  // keys: single-use access codes generated after a Discord login (/keys) and
  // consumed during registration (/register). `key` is the primary key; an
  // index on owner_dc_id lets an admin list all keys for a Discord account.
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.keys (
      key             TEXT PRIMARY KEY,
      owner_dc_id     TEXT,
      status          TEXT NOT NULL DEFAULT 'unused',
      used_by_open_id TEXT,
      created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
      used_at         TIMESTAMPTZ
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS keys_owner_dc_id_idx ON ${schema}.keys (owner_dc_id)`);

  // audit_log: immutable append-only security event log. Each login,
  // registration, key issuance, ban, password reset, and token refresh
  // writes one row here. Used for incident response and GDPR audits.
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.audit_log (
      id          BIGSERIAL PRIMARY KEY,
      event       TEXT NOT NULL,
      open_id     TEXT,
      uid         TEXT,
      ip          TEXT,
      user_agent  TEXT,
      meta        JSONB,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS audit_log_event_idx    ON ${schema}.audit_log (event)`);
  await p.query(`CREATE INDEX IF NOT EXISTS audit_log_open_id_idx  ON ${schema}.audit_log (open_id)`);
  await p.query(`CREATE INDEX IF NOT EXISTS audit_log_created_idx  ON ${schema}.audit_log (created_at DESC)`);

  // login_events: per-login history row (IP, user-agent, success/fail).
  // Gives players and admins a "where was I last logged in from?" view.
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.login_events (
      id          BIGSERIAL PRIMARY KEY,
      open_id     TEXT NOT NULL,
      uid         TEXT,
      ip          TEXT,
      user_agent  TEXT,
      method      TEXT,
      success     BOOLEAN NOT NULL DEFAULT TRUE,
      fail_reason TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS login_events_open_id_idx  ON ${schema}.login_events (open_id)`);
  await p.query(`CREATE INDEX IF NOT EXISTS login_events_created_idx  ON ${schema}.login_events (created_at DESC)`);

  // otp_codes: replaces the in-process Maps for email OTPs and password
  // reset codes. Survives server restarts and works across replicas.
  // `purpose` is 'otp' | 'reset'.
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.otp_codes (
      id          BIGSERIAL PRIMARY KEY,
      email       TEXT NOT NULL,
      purpose     TEXT NOT NULL,
      code        TEXT NOT NULL,
      attempts    INTEGER NOT NULL DEFAULT 0,
      expires_at  TIMESTAMPTZ NOT NULL,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS otp_codes_email_purpose_idx ON ${schema}.otp_codes (email, purpose)`);
  await p.query(`CREATE INDEX IF NOT EXISTS otp_codes_expires_idx       ON ${schema}.otp_codes (expires_at)`);

  // sessions: replaces the in-process Map for AES API sessions.
  // Keyed by session_id; the encrypted key is stored as TEXT.
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.sessions (
      session_id   TEXT PRIMARY KEY,
      session_key  TEXT NOT NULL,
      fingerprint  TEXT,
      action       TEXT,
      created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
      expires_at   TIMESTAMPTZ NOT NULL
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS sessions_expires_idx ON ${schema}.sessions (expires_at)`);

  // Migrate: add hwid and lockout columns to guests table
  await p.query(`ALTER TABLE ${schema}.guests ADD COLUMN IF NOT EXISTS hwid TEXT`);
  await p.query(`ALTER TABLE ${schema}.guests ADD COLUMN IF NOT EXISTS failed_attempts INTEGER DEFAULT 0`);
  await p.query(`ALTER TABLE ${schema}.guests ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ`);

  // redeem_codes: gift/reward codes for diamonds, items, or VIP access.
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.redeem_codes (
      code           TEXT PRIMARY KEY,
      reward_type    TEXT NOT NULL,
      reward_amount  INTEGER NOT NULL DEFAULT 1,
      reward_meta    JSONB,
      max_uses       INTEGER NOT NULL DEFAULT 1,
      used_count     INTEGER NOT NULL DEFAULT 0,
      is_active      BOOLEAN NOT NULL DEFAULT TRUE,
      expires_at     TIMESTAMPTZ,
      created_by     TEXT,
      created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS redeem_codes_active_idx ON ${schema}.redeem_codes (is_active, expires_at)`);

  // redeem_history: records each redemption by a player to prevent duplicate claims
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.redeem_history (
      id             BIGSERIAL PRIMARY KEY,
      code           TEXT NOT NULL,
      open_id        TEXT NOT NULL,
      uid            TEXT NOT NULL,
      reward_type    TEXT NOT NULL,
      reward_amount  INTEGER NOT NULL,
      ip             TEXT,
      redeemed_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS redeem_history_code_uid_idx ON ${schema}.redeem_history (code, uid)`);
  await p.query(`CREATE INDEX IF NOT EXISTS redeem_history_open_id_idx  ON ${schema}.redeem_history (open_id)`);

  // shop_packages: diamond top-up bundles with bonuses and pricing
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.shop_packages (
      id             TEXT PRIMARY KEY,
      name           TEXT NOT NULL,
      amount         INTEGER NOT NULL,
      bonus          INTEGER NOT NULL DEFAULT 0,
      price          NUMERIC(10, 2) NOT NULL,
      currency       TEXT NOT NULL DEFAULT 'USD',
      badge          TEXT,
      display_order  INTEGER NOT NULL DEFAULT 0,
      is_active      BOOLEAN NOT NULL DEFAULT TRUE,
      created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS shop_packages_active_idx ON ${schema}.shop_packages (is_active, display_order)`);

  // shop_orders: real top-up orders with status lifecycle
  await p.query(`
    CREATE TABLE IF NOT EXISTS ${schema}.shop_orders (
      id             TEXT PRIMARY KEY,
      player_id      TEXT NOT NULL,
      open_id        TEXT,
      package_id     TEXT NOT NULL,
      amount         INTEGER NOT NULL,
      bonus          INTEGER NOT NULL DEFAULT 0,
      total_amount   INTEGER NOT NULL,
      price          NUMERIC(10, 2) NOT NULL,
      currency       TEXT NOT NULL DEFAULT 'USD',
      payment_method TEXT NOT NULL DEFAULT 'credit_card',
      status         TEXT NOT NULL DEFAULT 'PENDING',
      created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
      completed_at   TIMESTAMPTZ,
      ip             TEXT
    )`);
  await p.query(`CREATE INDEX IF NOT EXISTS shop_orders_player_idx ON ${schema}.shop_orders (player_id)`);
  await p.query(`CREATE INDEX IF NOT EXISTS shop_orders_created_idx ON ${schema}.shop_orders (created_at DESC)`);

  // Seed default shop packages if empty
  await p.query(`
    INSERT INTO ${schema}.shop_packages (id, name, amount, bonus, price, currency, badge, display_order, is_active)
    VALUES
      ('pkg_100', '100 Diamonds', 100, 0, 0.99, 'USD', NULL, 1, TRUE),
      ('pkg_310', '310 Diamonds', 310, 30, 2.99, 'USD', 'Popular', 2, TRUE),
      ('pkg_520', '520 Diamonds', 520, 50, 4.99, 'USD', 'Best Value', 3, TRUE),
      ('pkg_1060', '1060 Diamonds', 1060, 100, 9.99, 'USD', 'Popular', 4, TRUE),
      ('pkg_2180', '2180 Diamonds', 2180, 220, 19.99, 'USD', 'Huge Bonus', 5, TRUE),
      ('pkg_5600', '5600 Diamonds', 5600, 600, 49.99, 'USD', 'Mega Deal', 6, TRUE),
      ('pkg_11500', '11500 Diamonds', 11500, 1500, 99.99, 'USD', 'Ultimate Roster', 7, TRUE)
    ON CONFLICT (id) DO NOTHING;
  `);

  startPairingSweeper();
  startOtpSweeper();
  startSessionSweeper();
  logger.info({ schema }, 'pg schema ensured');
}

// Periodically delete expired pairings (Postgres has no TTL index). Runs on the
// first service to call ensureSchema; unref'd so it never holds the process open.
function startPairingSweeper() {
  if (sweeper) return;
  const schema = safeSchema();
  const tick = () => {
    if (!pool) return;
    pool
      .query(`DELETE FROM ${schema}.pairings WHERE expires_at <= now()`)
      .catch((err) => logger.warn({ err }, 'pairings sweep failed'));
  };
  sweeper = setInterval(tick, config.PAIRING_SWEEP_INTERVAL_MS);
  if (sweeper.unref) sweeper.unref();
}

// Periodically delete expired OTP codes from DB.
let otpSweeper = null;
function startOtpSweeper() {
  if (otpSweeper) return;
  const schema = safeSchema();
  const tick = () => {
    if (!pool) return;
    pool
      .query(`DELETE FROM ${schema}.otp_codes WHERE expires_at <= now()`)
      .catch((err) => logger.warn({ err }, 'otp_codes sweep failed'));
  };
  otpSweeper = setInterval(tick, 5 * 60_000); // every 5 minutes
  if (otpSweeper.unref) otpSweeper.unref();
}

// Periodically delete expired API sessions from DB.
let sessionSweeper = null;
function startSessionSweeper() {
  if (sessionSweeper) return;
  const schema = safeSchema();
  const tick = () => {
    if (!pool) return;
    pool
      .query(`DELETE FROM ${schema}.sessions WHERE expires_at <= now()`)
      .catch((err) => logger.warn({ err }, 'sessions sweep failed'));
  };
  sessionSweeper = setInterval(tick, 10 * 60_000); // every 10 minutes
  if (sessionSweeper.unref) sessionSweeper.unref();
}

async function close() {
  if (sweeper) {
    clearInterval(sweeper);
    sweeper = null;
  }
  if (pool) {
    try {
      await pool.end();
    } finally {
      pool = null;
    }
  }
}

module.exports = { connect, ensureSchema, close };
