'use strict';
const H = require('./_hurricaneB');

function handler(reqObj, ctx) {
  const account = H.requireHurricaneAccount(ctx);
  if (!account) return {};
  const h = H.ensure(account);
  const levelId = H.num(reqObj?.level_id, 0);
  if (!levelId) return {};
  if (!h.started_levels.includes(levelId)) h.started_levels.push(levelId);
  ctx.savePlayer();
  ctx.logger.info(`[HurricaneB] start uid=${account.uid} level=${levelId}`);
  return {};
}

module.exports = { endpoint: 'StartHurricaneBSelectedLevel', reqType: 'CSStartHurricaneBSelectedLevelReq', resType: 'Empty', handler };
