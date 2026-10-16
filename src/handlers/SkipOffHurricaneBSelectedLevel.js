'use strict';
const H = require('./_hurricaneB');

function handler(reqObj, ctx) {
  const account = H.requireHurricaneAccount(ctx);
  if (!account) return {};
  const h = H.ensure(account);
  const levelId = H.num(reqObj?.level_id, 0);
  if (!levelId) return {};

  // Skip is intentionally server-side stateful. The proto has no response
  // payload, so invalid requests are logged and leave state untouched.
  const skipCost = 1;
  if (h.tokens < skipCost) {
    ctx.logger.warn(`[HurricaneB] skip denied uid=${account.uid} level=${levelId}: no tokens`);
    return {};
  }
  h.tokens -= skipCost;
  H.upsertMission(h, levelId, 0);
  h.started_levels = h.started_levels.filter((x) => Number(x) !== levelId);
  ctx.savePlayer();
  ctx.logger.info(`[HurricaneB] skip uid=${account.uid} level=${levelId} tokens=${h.tokens}`);
  return {};
}

module.exports = { endpoint: 'SkipOffHurricaneBSelectedLevel', reqType: 'CSSkipOffHurricaneBSelectedLevelReq', resType: 'Empty', handler };
