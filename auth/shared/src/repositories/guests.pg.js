'use strict';

// PostgreSQL implementation of the guests repository — the twin of
// guests.mongo.js. Selected by the dispatcher in guests.js when DATABASE_URL is
// set. Returns documents shaped EXACTLY like the Mongo repo (same field names,
// same JS types) so the route/flow code can't tell the backends apart:
//   - uid comes back as a string (node-postgres renders BIGINT as text, matching
//     the Mongo store which kept uid as a string),
//   - the token-expiry columns are coerced back to JS numbers (they're stored as
//     BIGINT unix-seconds; the callers do numeric `now > access_expiry` compares),
//   - renovation is a real boolean.

// The columns exposed to callers (== the Mongo AUTH_PROJECTION).
const SELECT_COLS =
  'open_id, uid, dc_id, dc_handle, dc_email, access_token, refresh_token, ' +
  'access_expiry, refresh_expiry, create_time, renovation, password_hash, platform, game_role, registered_at, last_login, ' +
  'hwid, failed_attempts, locked_until';

function mapGuest(row) {
  if (!row) return null;
  return {
    open_id: row.open_id,
    uid: row.uid == null ? null : String(row.uid),
    dc_id: row.dc_id,
    dc_handle: row.dc_handle,
    dc_email: row.dc_email,
    access_token: row.access_token,
    refresh_token: row.refresh_token,
    access_expiry: row.access_expiry == null ? null : Number(row.access_expiry),
    refresh_expiry: row.refresh_expiry == null ? null : Number(row.refresh_expiry),
    create_time: row.create_time == null ? null : Number(row.create_time),
    renovation: row.renovation === true,
    password_hash: row.password_hash,
    platform: row.platform == null ? null : Number(row.platform),
    game_role: row.game_role == null ? 0 : Number(row.game_role),
    registered_at: row.registered_at,
    last_login: row.last_login,
    hwid: row.hwid || null,
    failed_attempts: row.failed_attempts == null ? 0 : Number(row.failed_attempts),
    locked_until: row.locked_until ? new Date(row.locked_until).toISOString() : null,
  };
}

function createGuestsRepoPg({ pool, schema }) {
  const T = `${schema}.guests`;

  async function one(sql, params) {
    const { rows } = await pool.query(sql, params);
    return mapGuest(rows[0]);
  }

  async function getGameAccountByOpenId(openId) {
    try {
      const { rows } = await pool.query(
        'SELECT account_id, open_id, nickname FROM public.accounts WHERE open_id = $1 LIMIT 1',
        [openId]
      );
      return rows[0] || null;
    } catch (e) {
      return null;
    }
  }

  async function findByDcId(dcId) {
    return one(`SELECT ${SELECT_COLS} FROM ${T} WHERE dc_id = $1`, [dcId]);
  }

  async function findByUsername(username) {
    if (!username) return null;
    return one(`SELECT ${SELECT_COLS} FROM ${T} WHERE LOWER(dc_handle) = LOWER($1)`, [username.trim()]);
  }

  async function findByEmail(email) {
    if (!email) return null;
    return one(`SELECT ${SELECT_COLS} FROM ${T} WHERE LOWER(dc_email) = LOWER($1)`, [email.trim()]);
  }

  async function findByOpenId(openId) {
    return one(`SELECT ${SELECT_COLS} FROM ${T} WHERE open_id = $1`, [openId]);
  }

  async function findByAccessToken(token) {
    if (!token) return null;
    return one(`SELECT ${SELECT_COLS} FROM ${T} WHERE access_token = $1`, [token]);
  }

  async function findByRefreshToken(token) {
    if (!token) return null;
    return one(`SELECT ${SELECT_COLS} FROM ${T} WHERE refresh_token = $1`, [token]);
  }

  async function findByAccessAndRefreshToken(access, refresh) {
    if (!access || !refresh) return null;
    return one(
      `SELECT ${SELECT_COLS} FROM ${T} WHERE access_token = $1 AND refresh_token = $2`,
      [access, refresh]
    );
  }

  // Insert a fresh guest. The caller (login-flow) builds the full document; we
  // persist the known columns. A concurrent race on uid/dc_id raises a unique
  // violation (SQLSTATE 23505) which ids.withUidRetry catches and retries.
  async function insertUser(doc) {
    const d = { renovation: false, password_hash: null, platform: null, game_role: 0, ...doc };
    await pool.query(
      `INSERT INTO ${T}
         (open_id, uid, dc_id, dc_handle, dc_email, renovation,
          access_token, refresh_token, access_expiry, refresh_expiry, create_time,
          last_login, last_ip, registered_at, registered_ip, renovated_at, renovated_ip,
          password_hash, platform, game_role)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
      [
        d.open_id, d.uid, d.dc_id, d.dc_handle, d.dc_email, d.renovation === true,
        d.access_token, d.refresh_token, d.access_expiry, d.refresh_expiry, d.create_time,
        d.last_login, d.last_ip, d.registered_at, d.registered_ip, d.renovated_at, d.renovated_ip,
        d.password_hash, d.platform, d.game_role || 0,
      ]
    );
    return d;
  }

  // Update the SDK platform number (Garena/Facebook/Google/...) recorded for
  // this player, called each time they authenticate so /oauth/token/inspect
  // can report the account icon that matches how they actually logged in.
  async function updatePlatform(openId, platform) {
    await pool.query(
      `UPDATE ${T} SET platform = $2 WHERE open_id = $1`,
      [openId, platform]
    );
  }

  async function updateDiscordFields(openId, { dc_handle, dc_email }) {
    await pool.query(
      `UPDATE ${T} SET dc_handle = $2, dc_email = $3 WHERE open_id = $1`,
      [openId, dc_handle, dc_email]
    );
  }

  async function setPasswordHash(openId, passwordHash) {
    await pool.query(
      `UPDATE ${T} SET password_hash = $2 WHERE open_id = $1`,
      [openId, passwordHash]
    );
  }

  async function setTokens(openId, { access, refresh, access_expiry, refresh_expiry, create_time, last_login, last_ip }) {
    await pool.query(
      `UPDATE ${T} SET
         access_token = $2, refresh_token = $3, access_expiry = $4, refresh_expiry = $5,
         create_time = $6, last_login = $7, last_ip = $8
       WHERE open_id = $1`,
      [openId, access, refresh, access_expiry, refresh_expiry, create_time, last_login, last_ip]
    );
  }

  async function refreshAccessToken(openId, { access, access_expiry }) {
    await pool.query(
      `UPDATE ${T} SET access_token = $2, access_expiry = $3 WHERE open_id = $1`,
      [openId, access, access_expiry]
    );
  }

  async function clearTokens(openId) {
    await pool.query(
      `UPDATE ${T} SET access_token = NULL, refresh_token = NULL WHERE open_id = $1`,
      [openId]
    );
  }

  async function currentMaxUid() {
    const { rows } = await pool.query(`SELECT MAX(uid) AS max FROM ${T}`);
    const max = rows[0] && rows[0].max;
    return max == null ? null : Number(max);
  }

  async function search({ offset = 0, limit = 50, filter = null }) {
    let sql = `SELECT ${SELECT_COLS} FROM ${T}`;
    let params = [];
    if (filter) {
      sql += ` WHERE dc_email ILIKE $1 OR dc_handle ILIKE $1 OR uid::text ILIKE $1`;
      params = [`%${filter}%`];
      params.push(limit);
      sql += ` ORDER BY uid DESC LIMIT $${params.length}`;
    } else {
      params = [limit];
      sql += ` ORDER BY uid DESC LIMIT $1`;
    }
    params.push(offset);
    sql += ` OFFSET $${params.length}`;

    const { rows } = await pool.query(sql, params);
    return rows.map(mapGuest);
  }

  async function count(filter = null) {
    let sql = `SELECT COUNT(*) AS total FROM ${T}`;
    if (filter) {
      sql += ` WHERE dc_email ILIKE $1 OR dc_handle ILIKE $1 OR uid::text ILIKE $1`;
      const { rows } = await pool.query(sql, [`%${filter}%`]);
      return parseInt(rows[0].total);
    }
    const { rows } = await pool.query(sql);
    return parseInt(rows[0].total);
  }

  async function setGameRole(openId, gameRole) {
    await pool.query(
      `UPDATE ${T} SET game_role = $2 WHERE open_id = $1`,
      [openId, gameRole]
    );
  }

  async function updateHwid(openId, hwid) {
    if (!hwid) return;
    await pool.query(
      `UPDATE ${T} SET hwid = $2 WHERE open_id = $1`,
      [openId, hwid.trim()]
    );
  }

  async function recordFailedLogin(openId, maxAttempts = 5, lockoutMinutes = 15) {
    const { rows } = await pool.query(
      `UPDATE ${T} 
       SET failed_attempts = COALESCE(failed_attempts, 0) + 1,
           locked_until = CASE 
             WHEN COALESCE(failed_attempts, 0) + 1 >= $2 
             THEN now() + ($3 || ' minutes')::interval 
             ELSE locked_until 
           END
       WHERE open_id = $1
       RETURNING failed_attempts, locked_until`,
      [openId, maxAttempts, lockoutMinutes]
    );
    const r = rows[0];
    if (!r) return { failed_attempts: 1, locked_until: null, isLocked: false };
    const isLocked = r.locked_until && new Date(r.locked_until) > new Date();
    return {
      failed_attempts: Number(r.failed_attempts),
      locked_until: r.locked_until ? new Date(r.locked_until).toISOString() : null,
      isLocked,
    };
  }

  async function resetFailedLogins(openId) {
    await pool.query(
      `UPDATE ${T} SET failed_attempts = 0, locked_until = NULL WHERE open_id = $1`,
      [openId]
    );
  }

  return {
    findByDcId,
    findByUsername,
    findByEmail,
    findByOpenId,
    findByAccessToken,
    findByRefreshToken,
    findByAccessAndRefreshToken,
    insertUser,
    updateDiscordFields,
    setPasswordHash,
    setTokens,
    updatePlatform,
    refreshAccessToken,
    clearTokens,
    currentMaxUid,
    search,
    count,
    setGameRole,
    updateHwid,
    recordFailedLogin,
    resetFailedLogins,
    getGameAccountByOpenId,
  };
}

module.exports = { createGuestsRepoPg, mapGuest };
