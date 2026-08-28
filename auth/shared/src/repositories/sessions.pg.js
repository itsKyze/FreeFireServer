'use strict';

// PostgreSQL repository for the sessions table.
// Replaces the in-process Map used by api.js for AES encrypted API sessions.
// Sessions survive server restarts and work across replicas.

const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes

function createSessionsRepoPg({ pool, schema }) {
  const T = `${schema}.sessions`;

  /**
   * Create a new API session and return the session_id + key.
   */
  async function create({ sessionId, sessionKey, fingerprint = null, action = 'generic' }) {
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await pool.query(
      `INSERT INTO ${T} (session_id, session_key, fingerprint, action, expires_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (session_id) DO UPDATE
         SET session_key = EXCLUDED.session_key,
             fingerprint = EXCLUDED.fingerprint,
             action      = EXCLUDED.action,
             created_at  = now(),
             expires_at  = EXCLUDED.expires_at`,
      [sessionId, sessionKey, fingerprint, action, expiresAt]
    );
    return { sessionId, key: sessionKey, ttl: SESSION_TTL_MS / 1000 };
  }

  /**
   * Retrieve a session by ID. Returns null if not found or expired.
   */
  async function get(sessionId) {
    if (!sessionId) return null;
    const { rows } = await pool.query(
      `SELECT session_id, session_key, fingerprint, action, created_at, expires_at
         FROM ${T}
        WHERE session_id = $1 AND expires_at > now()`,
      [sessionId]
    );
    if (!rows[0]) return null;
    return {
      key: rows[0].session_key,
      fingerprint: rows[0].fingerprint,
      action: rows[0].action,
      createdAt: new Date(rows[0].created_at).getTime(),
    };
  }

  /**
   * Delete a session (explicit logout / invalidation).
   */
  async function remove(sessionId) {
    if (!sessionId) return;
    await pool.query(`DELETE FROM ${T} WHERE session_id = $1`, [sessionId]);
  }

  return { create, get, remove, SESSION_TTL_MS };
}

// Fallback in-memory implementation for the Mongo backend (Mongo path has no
// sessions table). Matches the same interface so api.js stays backend-agnostic.
function createSessionsRepoMemory() {
  const store = new Map();

  // Prune every minute
  const interval = setInterval(() => {
    const now = Date.now();
    for (const [id, s] of store) {
      if (now - s.createdAt > SESSION_TTL_MS) store.delete(id);
    }
  }, 60_000);
  if (interval.unref) interval.unref();

  function create({ sessionId, sessionKey, fingerprint = null, action = 'generic' }) {
    store.set(sessionId, { key: sessionKey, fingerprint, action, createdAt: Date.now() });
    return { sessionId, key: sessionKey, ttl: SESSION_TTL_MS / 1000 };
  }

  function get(sessionId) {
    const s = store.get(sessionId);
    if (!s) return null;
    if (Date.now() - s.createdAt > SESSION_TTL_MS) { store.delete(sessionId); return null; }
    return s;
  }

  function remove(sessionId) { store.delete(sessionId); }

  return { create, get, remove, SESSION_TTL_MS };
}

module.exports = { createSessionsRepoPg, createSessionsRepoMemory, SESSION_TTL_MS };
