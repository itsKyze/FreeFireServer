'use strict';

const express = require('express');
const { config, logger } = require('@auth/shared');

function createHealthRouter({ storeHandle }) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    const startTime = Date.now();
    let dbConnected = false;
    let latencyMs = 0;
    let dbError = null;

    try {
      if (storeHandle && storeHandle.backend === 'pg' && storeHandle.pool) {
        const client = await storeHandle.pool.connect();
        try {
          await client.query('SELECT 1');
          dbConnected = true;
        } finally {
          client.release();
        }
      } else if (storeHandle && storeHandle.db) {
        await storeHandle.db.command({ ping: 1 });
        dbConnected = true;
      }
      latencyMs = Date.now() - startTime;
    } catch (err) {
      dbError = err.message;
      logger.error({ err }, 'healthcheck database ping failed');
    }

    const mem = process.memoryUsage();
    const isHealthy = dbConnected;

    const payload = {
      status: isHealthy ? 'healthy' : 'unhealthy',
      service: 'login-server',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: config.NODE_ENV,
      database: {
        backend: storeHandle ? storeHandle.backend : config.DB_BACKEND,
        connected: dbConnected,
        latencyMs,
        ...(dbError ? { error: dbError } : {}),
      },
      memory: {
        rssMb: Math.round((mem.rss / 1024 / 1024) * 100) / 100,
        heapUsedMb: Math.round((mem.heapUsed / 1024 / 1024) * 100) / 100,
        heapTotalMb: Math.round((mem.heapTotal / 1024 / 1024) * 100) / 100,
      },
    };

    return res.status(isHealthy ? 200 : 503).json(payload);
  });

  return router;
}

module.exports = { createHealthRouter };
