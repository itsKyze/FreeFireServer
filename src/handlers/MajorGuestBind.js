'use strict';
const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return { result: 1 };

  const openId = String(req?.guest_open_id || '').trim();
  if (!openId) return { result: 2 };

  const repo = getRepo();
  const result = await repo.bindIdentity(
    Number(account.uid), 'guest', openId,
    Number(req.guest_platform_type || 0),
    req.guest_access_token || req.access_token || null
  );

  if (!result.ok) return { result: result.reason === 'IDENTITY_ALREADY_BOUND' ? 3 : 4 };

  // Keep the account document consistent with the relational identity row.
  account.guest_identity = {
    open_id: openId,
    platform_type: Number(req.guest_platform_type || 0)
  };
  await repo.save(account);

  ctx.logger.info(`[MajorGuestBind] PostgreSQL uid=${account.uid} guest_open_id=${openId}`);
  return { result: 0 };
}

module.exports = {
  endpoint: 'MajorGuestBind',
  reqType: 'PlatformGuestBindReq',
  resType: 'PlatformGuestBindRes',
  handler
};
