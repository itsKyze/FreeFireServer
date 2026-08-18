'use strict';

// PostgreSQL implementation of the keys repository — twin of keys.mongo.js.
// Keys are access codes generated after a Discord login (on /keys) and consumed
// once during registration (on /register). A key is single-use: once its status
// flips to 'used' it can never be redeemed again.

function mapKey(row) {
  if (!row) return null;
  return {
    key: row.key,
    owner_dc_id: row.owner_dc_id,
    status: row.status,
    used_by_open_id: row.used_by_open_id,
    created_at: row.created_at,
    used_at: row.used_at,
  };
}

function createKeysRepoPg({ pool, schema }) {
  const T = `${schema}.keys`;

  async function one(sql, params) {
    const { rows } = await pool.query(sql, params);
    return mapKey(rows[0]);
  }

  async function findByKey(key) {
    return one(`SELECT * FROM ${T} WHERE key = $1`, [key]);
  }

  // Atomically mark an unused key as used, returning the consumed row (or null
  // if the key was missing or already used). Single-use guarantee.
  async function consume(key, usedByOpenId, { now = new Date() } = {}) {
    const { rows } = await pool.query(
      `UPDATE ${T}
         SET status = 'used', used_by_open_id = $2, used_at = $3
       WHERE key = $1 AND status = 'unused'
       RETURNING *`,
      [key, usedByOpenId, now]
    );
    return mapKey(rows[0]);
  }

  async function insertKey(doc) {
    const d = { status: 'unused', used_by_open_id: null, used_at: null, ...doc };
    await pool.query(
      `INSERT INTO ${T} (key, owner_dc_id, status, used_by_open_id, used_at)
       VALUES ($1,$2,$3,$4,$5)`,
      [d.key, d.owner_dc_id || null, d.status, d.used_by_open_id, d.used_at]
    );
    return d;
  }

  async function listAll(limit = 1000) {
    const { rows } = await pool.query(
      `SELECT * FROM ${T} ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );
    return rows.map(mapKey);
  }

  async function deleteKey(key) {
    await pool.query(`DELETE FROM ${T} WHERE key = $1`, [key]);
  }

  return { findByKey, consume, insertKey, listAll, deleteKey };
}

module.exports = { createKeysRepoPg, mapKey };
