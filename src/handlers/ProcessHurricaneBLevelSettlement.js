'use strict';
const H = require('./_hurricaneB');

function handler(reqObj, ctx) {
  const account = H.requireHurricaneAccount(ctx);
  if (!account) return {};
  const h = H.ensure(account);
  const levelId = H.num(reqObj?.level_id, 0);
  const score = Math.min(3, H.num(reqObj?.star_score, 0));
  if (!levelId) return { account_id: Number(account.uid) };

  const before = H.findMission(h, levelId);
  const oldStars = before ? H.num(before.star_number, 0) : 0;
  H.upsertMission(h, levelId, score);
  const after = H.findMission(h, levelId);
  const newStars = after ? H.num(after.star_number, 0) : oldStars;
  const delta = Math.max(0, newStars - oldStars);

  h.started_levels = h.started_levels.filter((x) => Number(x) !== levelId);
  h.team_process += delta * H.PROCESS_PER_LEVEL;
  ctx.savePlayer();

  ctx.logger.info(`[HurricaneB] settlement uid=${account.uid} level=${levelId} stars=${newStars} delta=${delta} team_process=${h.team_process}`);
  return { account_id: Number(account.uid) };
}

module.exports = { endpoint: 'ProcessHurricaneBLevelSettlement', reqType: 'CSProcessHurricaneBLevelSettlementReq', resType: 'CSProcessHurricaneBLevelSettlementRes', handler };
