'use strict';
const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return { success: false };

  const openId = String(req?.secondary_open_id || '').trim();
  if (!openId) return { success: false };

  const repo = getRepo();
  const result = await repo.bindIdentity(
    Number(account.uid), 'secondary', openId,
    Number(req.secondary_platform_type || req.platform_type || 0),
    req.secondary_access_token || req.access_token || null
  );

  if (!result.ok) return { success: false };

  account.secondary_identity = {
    open_id: openId,
    platform_type: Number(req.secondary_platform_type || req.platform_type || 0)
  };
  await repo.save(account);

  ctx.logger.info(`[MajorSecondaryAccountBind] PostgreSQL uid=${account.uid} secondary_open_id=${openId}`);
  return { success: true };
}

module.exports = {
  endpoint: 'MajorSecondaryAccountBind',
  reqType: 'PlatformSecondaryAccountBindReq',
  resType: 'SecondaryAccountBindRes',
  handler
};
