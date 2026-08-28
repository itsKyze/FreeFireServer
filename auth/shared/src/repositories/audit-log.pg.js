'use strict';

// PostgreSQL repository for the audit_log table.
// Each method appends a row; there is no update/delete path — audit logs
// are immutable. Reads are exposed only for the admin panel.

function createAuditLogRepoPg({ pool, schema }) {
  const T = `${schema}.audit_log`;

  /**
   * Append one audit event. Non-blocking — errors are swallowed so a DB
   * hiccup never breaks the calling request.
   *
   * @param {object} opts
   * @param {string}  opts.event       — e.g. 'login', 'register', 'key_issue'
   * @param {string}  [opts.openId]    — player's open_id (may be null for pre-auth events)
   * @param {string}  [opts.uid]       — player's uid
   * @param {string}  [opts.ip]        — request IP
   * @param {string}  [opts.userAgent] — request User-Agent
   * @param {object}  [opts.meta]      — arbitrary JSONB payload
   */
  async function append({ event, openId = null, uid = null, ip = null, userAgent = null, meta = null }) {
    try {
      await pool.query(
        `INSERT INTO ${T} (event, open_id, uid, ip, user_agent, meta)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [event, openId, uid ? String(uid) : null, ip, userAgent, meta ? JSON.stringify(meta) : null]
      );
    } catch (err) {
      // Do not throw — audit failures must never break the main request.
      try { require('../logger').logger.warn({ err }, 'audit_log append failed'); } catch {}
    }
  }

  /**
   * Read recent audit events for the admin panel.
   * @param {object} opts
   * @param {string}  [opts.openId]  — filter by open_id
   * @param {string}  [opts.event]   — filter by event type
   * @param {number}  [opts.limit]   — max rows (default 100)
   * @param {number}  [opts.offset]  — pagination offset
   */
  async function query({ openId = null, event = null, limit = 100, offset = 0 } = {}) {
    const conditions = [];
    const params = [];
    if (openId) { params.push(openId);  conditions.push(`open_id = $${params.length}`); }
    if (event)  { params.push(event);   conditions.push(`event   = $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    params.push(limit, offset);
    const { rows } = await pool.query(
      `SELECT id, event, open_id, uid, ip, user_agent, meta, created_at
         FROM ${T} ${where}
        ORDER BY created_at DESC
        LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return rows;
  }

  return { append, query };
}

module.exports = { createAuditLogRepoPg };
