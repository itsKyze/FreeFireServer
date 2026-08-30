'use strict';

const express = require('express');
const {
  createRateLimiter,
  asyncHandler,
  webhookNotifier,
  sendDiscordWebhook,
  config,
} = require('@auth/shared');

function registerShopRoutes(app, { shop, guests, accounts, sessions }) {
  const lookupRateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 30,
    blockMs: 2 * 60_000,
  });

  const orderRateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 15,
    blockMs: 2 * 60_000,
  });

  // 1. Get Active Shop Packages
  app.get('/api/shop/packages', asyncHandler(async (req, res) => {
    const packages = await shop.listActivePackages();
    return res.status(200).json({
      success: true,
      packages,
    });
  }));

  // 2. Player Account Lookup & Verification
  app.post('/api/shop/player/lookup', lookupRateLimit, asyncHandler(async (req, res) => {
    const { playerId, region } = req.body || {};
    if (!playerId) {
      return res.status(400).json({
        success: false,
        message: 'Player ID is required',
      });
    }

    const player = await shop.lookupPlayer(playerId);
    if (!player) {
      return res.status(404).json({
        success: false,
        found: false,
        message: 'Player account not found. Please verify your Player ID / UID.',
      });
    }

    return res.status(200).json({
      success: true,
      player: {
        playerId: player.playerId,
        nickname: player.nickname,
        level: player.level,
        region: region || player.region || 'ME',
        gems: player.gems,
        coins: player.coins,
      },
    });
  }));

  // 3. Create Top-Up Order
  app.post('/api/shop/orders', orderRateLimit, asyncHandler(async (req, res) => {
    const { playerId, packageId, paymentMethod } = req.body || {};
    if (!playerId || !packageId) {
      return res.status(400).json({
        success: false,
        message: 'Player ID and Package selection are required',
      });
    }

    // Verify player existence first
    const player = await shop.lookupPlayer(playerId);
    if (!player) {
      return res.status(404).json({
        success: false,
        message: 'Invalid Player ID. Account does not exist.',
      });
    }

    const pkg = await shop.getPackageById(packageId);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: 'Selected package is invalid or currently inactive.',
      });
    }

    const order = await shop.createOrder({
      playerId: player.playerId,
      openId: player.openId,
      packageId: pkg.id,
      paymentMethod: paymentMethod || 'credit_card',
      ip: req.ip,
    });

    req.log && req.log.info({ orderId: order.id, playerId: player.playerId, amount: order.total_amount }, 'shop order created');

    return res.status(201).json({
      success: true,
      order: {
        id: order.id,
        playerId: order.player_id,
        nickname: player.nickname,
        packageId: order.package_id,
        packageName: pkg.name,
        amount: order.amount,
        bonus: order.bonus,
        totalAmount: order.total_amount,
        price: order.price,
        currency: order.currency,
        paymentMethod: order.payment_method,
        status: order.status,
        createdAt: order.created_at,
      },
    });
  }));

  // 4. Process & Complete Payment (Server-side validation and instant diamond delivery)
  app.post('/api/shop/orders/:id/process', orderRateLimit, asyncHandler(async (req, res) => {
    const orderId = req.params.id;
    const { paymentProvider, paymentRef } = req.body || {};

    const existingOrder = await shop.getOrderById(orderId);
    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (existingOrder.status === 'COMPLETED') {
      return res.status(200).json({
        success: true,
        alreadyCompleted: true,
        order: existingOrder,
        message: 'Order was already completed.',
      });
    }

    const result = await shop.processOrderPayment({
      orderId,
      paymentProvider: paymentProvider || 'gateway',
      paymentRef: paymentRef || `PAY-${Date.now()}`,
      ip: req.ip,
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message || 'Payment processing failed.',
      });
    }

    // Dispatch Discord Webhook Alert
    sendDiscordWebhook(config.DISCORD_WEBHOOK_URL, {
      username: 'Euxiss Shop Guard',
      embeds: [
        {
          title: '💎 Diamond Top-Up Completed',
          color: 0x00f8b9,
          fields: [
            { name: 'Order ID', value: `\`${result.order.id}\``, inline: true },
            { name: 'Player ID', value: `\`${result.order.player_id}\``, inline: true },
            { name: 'Diamonds Added', value: `**+${result.diamondsGranted} 💎**`, inline: true },
            { name: 'Amount Paid', value: `$${result.order.price} ${result.order.currency}`, inline: true },
            { name: 'Payment Method', value: result.order.payment_method, inline: true },
            { name: 'IP', value: `\`${req.ip || 'Unknown'}\``, inline: true },
          ],
          timestamp: new Date().toISOString(),
          footer: { text: 'FreeFireServer Shop System' },
        },
      ],
    });

    return res.status(200).json({
      success: true,
      message: `Payment successful! Added ${result.diamondsGranted} Diamonds to your account.`,
      order: result.order,
      diamondsGranted: result.diamondsGranted,
    });
  }));

  // 5. Get Order Details
  app.get('/api/shop/orders/:id', asyncHandler(async (req, res) => {
    const orderId = req.params.id;
    const order = await shop.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    return res.status(200).json({ success: true, order });
  }));

  // 6. List Player Order History
  app.get('/api/shop/orders', asyncHandler(async (req, res) => {
    const playerId = req.query.playerId || req.query.player_id;
    const openId = req.query.openId || req.query.open_id;
    const status = req.query.status;
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const offset = Number(req.query.offset) || 0;

    const orders = await shop.listOrders({
      playerId,
      openId,
      status,
      limit,
      offset,
    });

    return res.status(200).json({
      success: true,
      orders,
    });
  }));
}

module.exports = registerShopRoutes;
