'use strict';

function createRedeemRepoPg({ pool, schema }) {
  const CODES_TABLE = `${schema}.redeem_codes`;
  const HISTORY_TABLE = `${schema}.redeem_history`;

  async function createCode({
    code,
    rewardType,
    rewardAmount = 1,
    rewardMeta = null,
    maxUses = 1,
    expiresAt = null,
    createdBy = 'admin',
  }) {
    if (!code) throw new Error('Code is required');
    const normalizedCode = code.trim().toUpperCase();
    const { rows } = await pool.query(
      `INSERT INTO ${CODES_TABLE}
         (code, reward_type, reward_amount, reward_meta, max_uses, expires_at, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        normalizedCode,
        rewardType,
        rewardAmount,
        rewardMeta ? JSON.stringify(rewardMeta) : null,
        maxUses,
        expiresAt,
        createdBy,
      ]
    );
    return rows[0];
  }

  async function getCode(code) {
    if (!code) return null;
    const { rows } = await pool.query(
      `SELECT * FROM ${CODES_TABLE} WHERE code = $1 LIMIT 1`,
      [code.trim().toUpperCase()]
    );
    return rows[0] || null;
  }

  async function redeemCode({ code, openId, uid, ip = null }) {
    if (!code || !openId || !uid) {
      return { success: false, reason: 'INVALID_PARAMS', message: 'Missing parameters' };
    }

    const normalizedCode = code.trim().toUpperCase();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Check code existence and validity
      const { rows: codeRows } = await client.query(
        `SELECT * FROM ${CODES_TABLE} 
         WHERE code = $1 
         FOR UPDATE`,
        [normalizedCode]
      );

      const codeDoc = codeRows[0];
      if (!codeDoc) {
        await client.query('ROLLBACK');
        return { success: false, reason: 'NOT_FOUND', message: 'Code does not exist' };
      }

      if (!codeDoc.is_active) {
        await client.query('ROLLBACK');
        return { success: false, reason: 'INACTIVE', message: 'This code is no longer active' };
      }

      if (codeDoc.expires_at && new Date(codeDoc.expires_at) < new Date()) {
        await client.query('ROLLBACK');
        return { success: false, reason: 'EXPIRED', message: 'This code has expired' };
      }

      if (codeDoc.max_uses > 0 && codeDoc.used_count >= codeDoc.max_uses) {
        await client.query('ROLLBACK');
        return { success: false, reason: 'MAX_USES_REACHED', message: 'This code has reached maximum uses' };
      }

      // Check if this player already claimed this code
      const { rows: historyRows } = await client.query(
        `SELECT id FROM ${HISTORY_TABLE} WHERE code = $1 AND (open_id = $2 OR uid = $3) LIMIT 1`,
        [normalizedCode, openId, String(uid)]
      );

      if (historyRows.length > 0) {
        await client.query('ROLLBACK');
        return { success: false, reason: 'ALREADY_REDEEMED', message: 'You have already redeemed this code' };
      }

      // Insert redemption record
      await client.query(
        `INSERT INTO ${HISTORY_TABLE} (code, open_id, uid, reward_type, reward_amount, ip)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [normalizedCode, openId, String(uid), codeDoc.reward_type, codeDoc.reward_amount, ip]
      );

      // Increment used_count on code
      await client.query(
        `UPDATE ${CODES_TABLE} SET used_count = used_count + 1 WHERE code = $1`,
        [normalizedCode]
      );

      // Automatically credit the game account in public.accounts if present
      const rType = String(codeDoc.reward_type || '').toLowerCase();
      const amount = Number(codeDoc.reward_amount) || 1;

      try {
        if (rType === 'diamonds' || rType === 'gems') {
          await client.query(
            `UPDATE public.accounts
             SET state = jsonb_set(
               jsonb_set(
                 COALESCE(state, '{}'::jsonb),
                 '{gems}',
                 to_jsonb(COALESCE((state->>'gems')::int, 0) + $1)
               ),
               '{wallet,gems}',
               to_jsonb(COALESCE((state->'wallet'->>'gems')::int, 0) + $1)
             )
             WHERE open_id = $2 OR account_id = $3`,
            [amount, openId, Number(uid)]
          );
        } else if (rType === 'coins' || rType === 'gold') {
          await client.query(
            `UPDATE public.accounts
             SET state = jsonb_set(
               jsonb_set(
                 COALESCE(state, '{}'::jsonb),
                 '{coins}',
                 to_jsonb(COALESCE((state->>'coins')::int, 0) + $1)
               ),
               '{wallet,coins}',
               to_jsonb(COALESCE((state->'wallet'->>'coins')::int, 0) + $1)
             )
             WHERE open_id = $2 OR account_id = $3`,
            [amount, openId, Number(uid)]
          );
        } else if (rType === 'vip' || rType === 'streamer') {
          const roleBit = rType === 'streamer' ? 4 : 2; // GM=1, VIP=2, STREAMER=4
          await client.query(
            `UPDATE ${schema}.guests SET game_role = COALESCE(game_role, 0) | $1 WHERE open_id = $2`,
            [roleBit, openId]
          );
        }
      } catch (applyErr) {
        // If public.accounts is not yet initialized for this player, it will be awarded on first game login
      }

      await client.query('COMMIT');

      return {
        success: true,
        rewardType: codeDoc.reward_type,
        rewardAmount: codeDoc.reward_amount,
        rewardMeta: codeDoc.reward_meta,
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async function listCodes({ offset = 0, limit = 50, filter = null }) {
    let sql = `SELECT * FROM ${CODES_TABLE}`;
    const params = [];
    if (filter) {
      sql += ` WHERE code ILIKE $1 OR reward_type ILIKE $1`;
      params.push(`%${filter}%`);
      sql += ` ORDER BY created_at DESC LIMIT $2 OFFSET $3`;
      params.push(limit, offset);
    } else {
      sql += ` ORDER BY created_at DESC LIMIT $1 OFFSET $2`;
      params.push(limit, offset);
    }
    const { rows } = await pool.query(sql, params);
    return rows;
  }

  async function getUserRedemptions(openId) {
    const { rows } = await pool.query(
      `SELECT * FROM ${HISTORY_TABLE} WHERE open_id = $1 ORDER BY redeemed_at DESC`,
      [openId]
    );
    return rows;
  }

  return {
    createCode,
    getCode,
    redeemCode,
    listCodes,
    getUserRedemptions,
  };
}

module.exports = { createRedeemRepoPg };
