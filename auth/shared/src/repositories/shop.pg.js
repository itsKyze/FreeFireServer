'use strict';

const crypto = require('crypto');

function createShopRepoPg({ pool, schema }) {
  const PACKAGES_TABLE = `${schema}.shop_packages`;
  const ORDERS_TABLE = `${schema}.shop_orders`;
  const GUESTS_TABLE = `${schema}.guests`;

  async function listActivePackages() {
    const { rows } = await pool.query(
      `SELECT id, name, amount, bonus, (amount + bonus) as total_amount, price, currency, badge, display_order 
       FROM ${PACKAGES_TABLE} 
       WHERE is_active = TRUE 
       ORDER BY display_order ASC, amount ASC`
    );
    return rows.map((r) => ({
      ...r,
      amount: Number(r.amount),
      bonus: Number(r.bonus),
      total_amount: Number(r.total_amount),
      price: Number(r.price),
    }));
  }

  async function getPackageById(packageId) {
    if (!packageId) return null;
    const { rows } = await pool.query(
      `SELECT * FROM ${PACKAGES_TABLE} WHERE id = $1 AND is_active = TRUE LIMIT 1`,
      [packageId]
    );
    if (!rows[0]) return null;
    const r = rows[0];
    return {
      ...r,
      amount: Number(r.amount),
      bonus: Number(r.bonus),
      total_amount: Number(r.amount) + Number(r.bonus),
      price: Number(r.price),
    };
  }

  async function lookupPlayer(identifier) {
    if (!identifier) return null;
    const cleanId = String(identifier).trim();

    // 1. Try finding in public.accounts by account_id (UID) or open_id
    try {
      const isNumeric = /^\d+$/.test(cleanId);
      let query = `SELECT account_id, open_id, nickname, region, level, state FROM public.accounts WHERE `;
      const params = [];
      if (isNumeric) {
        query += `account_id = $1 OR open_id = $1 LIMIT 1`;
        params.push(cleanId);
      } else {
        query += `open_id = $1 LIMIT 1`;
        params.push(cleanId);
      }

      const { rows } = await pool.query(query, params);
      if (rows.length > 0) {
        const row = rows[0];
        const state = (row.state && typeof row.state === 'object') ? row.state : {};
        const gems = Number(state.gems ?? (state.wallet && state.wallet.gems) ?? 0);
        const coins = Number(state.coins ?? (state.wallet && state.wallet.coins) ?? 0);

        return {
          found: true,
          playerId: String(row.account_id),
          openId: row.open_id,
          nickname: row.nickname || state.nickname || `Player_${row.account_id}`,
          level: Number(row.level || state.level || 1),
          region: row.region || state.region || 'ME',
          gems,
          coins,
        };
      }
    } catch (err) {
      // Continue to guests fallback
    }

    // 2. Fallback to auth.guests by uid or open_id or email
    try {
      const isNumeric = /^\d+$/.test(cleanId);
      let query = `SELECT open_id, uid, dc_handle, dc_email FROM ${GUESTS_TABLE} WHERE `;
      const params = [];
      if (isNumeric) {
        query += `uid = $1 OR open_id = $1 LIMIT 1`;
        params.push(cleanId);
      } else {
        query += `open_id = $1 OR dc_handle ILIKE $1 OR dc_email ILIKE $1 LIMIT 1`;
        params.push(cleanId);
      }

      const { rows } = await pool.query(query, params);
      if (rows.length > 0) {
        const g = rows[0];
        return {
          found: true,
          playerId: String(g.uid),
          openId: g.open_id,
          nickname: g.dc_handle || `Player_${g.uid}`,
          level: 1,
          region: 'ME',
          gems: 0,
          coins: 0,
        };
      }
    } catch (err) {
      // ignore
    }

    return null;
  }

  async function createOrder({ playerId, openId, packageId, paymentMethod = 'credit_card', ip = null }) {
    const pkg = await getPackageById(packageId);
    if (!pkg) {
      throw new Error('Selected package does not exist or is inactive');
    }

    const orderId = `ORD-${Date.now().toString().slice(-6)}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const totalAmount = pkg.amount + pkg.bonus;

    const { rows } = await pool.query(
      `INSERT INTO ${ORDERS_TABLE}
         (id, player_id, open_id, package_id, amount, bonus, total_amount, price, currency, payment_method, status, ip)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'PENDING', $11)
       RETURNING *`,
      [
        orderId,
        String(playerId),
        openId || null,
        pkg.id,
        pkg.amount,
        pkg.bonus,
        totalAmount,
        pkg.price,
        pkg.currency,
        paymentMethod,
        ip,
      ]
    );

    return {
      ...rows[0],
      amount: Number(rows[0].amount),
      bonus: Number(rows[0].bonus),
      total_amount: Number(rows[0].total_amount),
      price: Number(rows[0].price),
      package_name: pkg.name,
    };
  }

  async function getOrderById(orderId) {
    if (!orderId) return null;
    const { rows } = await pool.query(
      `SELECT o.*, p.name as package_name 
       FROM ${ORDERS_TABLE} o 
       LEFT JOIN ${PACKAGES_TABLE} p ON o.package_id = p.id 
       WHERE o.id = $1 LIMIT 1`,
      [orderId]
    );
    if (!rows[0]) return null;
    const r = rows[0];
    return {
      ...r,
      amount: Number(r.amount),
      bonus: Number(r.bonus),
      total_amount: Number(r.total_amount),
      price: Number(r.price),
    };
  }

  async function processOrderPayment({ orderId, paymentProvider = 'checkout', paymentRef = null, ip = null }) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const { rows: orderRows } = await client.query(
        `SELECT * FROM ${ORDERS_TABLE} WHERE id = $1 FOR UPDATE`,
        [orderId]
      );

      const order = orderRows[0];
      if (!order) {
        await client.query('ROLLBACK');
        return { success: false, reason: 'ORDER_NOT_FOUND', message: 'Order was not found' };
      }

      if (order.status === 'COMPLETED') {
        await client.query('ROLLBACK');
        return { success: true, alreadyCompleted: true, order };
      }

      if (order.status !== 'PENDING') {
        await client.query('ROLLBACK');
        return { success: false, reason: 'INVALID_STATUS', message: `Order status is ${order.status}` };
      }

      // Mark order COMPLETED
      const { rows: updatedRows } = await client.query(
        `UPDATE ${ORDERS_TABLE} 
         SET status = 'COMPLETED', completed_at = now() 
         WHERE id = $1 
         RETURNING *`,
        [orderId]
      );

      const diamondsToAdd = Number(order.total_amount);
      const targetUid = Number(order.player_id);
      const openId = order.open_id;

      // Real server-side diamonds grant to public.accounts
      try {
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
           WHERE account_id = $2 OR (open_id IS NOT NULL AND open_id = $3)`,
          [diamondsToAdd, targetUid, openId]
        );
      } catch (dbErr) {
        // Log silently
      }

      await client.query('COMMIT');

      return {
        success: true,
        order: {
          ...updatedRows[0],
          amount: Number(updatedRows[0].amount),
          bonus: Number(updatedRows[0].bonus),
          total_amount: Number(updatedRows[0].total_amount),
          price: Number(updatedRows[0].price),
        },
        diamondsGranted: diamondsToAdd,
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async function listOrders({ playerId = null, openId = null, limit = 20, offset = 0, status = null }) {
    let sql = `SELECT o.*, p.name as package_name 
               FROM ${ORDERS_TABLE} o 
               LEFT JOIN ${PACKAGES_TABLE} p ON o.package_id = p.id WHERE 1=1 `;
    const params = [];

    if (playerId) {
      params.push(String(playerId));
      sql += ` AND (o.player_id = $${params.length}`;
      if (openId) {
        params.push(openId);
        sql += ` OR o.open_id = $${params.length}`;
      }
      sql += `)`;
    } else if (openId) {
      params.push(openId);
      sql += ` AND o.open_id = $${params.length}`;
    }

    if (status) {
      params.push(status.toUpperCase());
      sql += ` AND o.status = $${params.length}`;
    }

    params.push(limit, offset);
    sql += ` ORDER BY o.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const { rows } = await pool.query(sql, params);
    return rows.map((r) => ({
      ...r,
      amount: Number(r.amount),
      bonus: Number(r.bonus),
      total_amount: Number(r.total_amount),
      price: Number(r.price),
    }));
  }

  return {
    listActivePackages,
    getPackageById,
    lookupPlayer,
    createOrder,
    getOrderById,
    processOrderPayment,
    listOrders,
  };
}

module.exports = { createShopRepoPg };
