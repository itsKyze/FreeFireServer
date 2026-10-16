'use strict';
const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const supplied = String(req?.login_token || '').trim();
  if (supplied && supplied !== String(account.token || '')) {
    ctx.logger.warn(`[MajorDelAccount] uid=${account.uid} token mismatch`);
    return {};
  }

  const repo = getRepo();
  const deleted = await repo.deleteAccount(Number(account.uid));
  if (deleted) ctx.logger.info(`[MajorDelAccount] PostgreSQL soft-deleted uid=${account.uid}`);
  return {};
}

module.exports = {
  endpoint: 'MajorDelAccount',
  reqType: 'CSDelAccountReq',
  resType: 'Empty',
  handler
};
