'use strict';
const H = require('./_hurricaneB');

async function handler(reqObj, ctx) {
  const account = H.requireHurricaneAccount(ctx);
  if (!account) return {};
  const h = H.ensure(account);
  const inviterId = H.num(reqObj?.inviter_id, 0);
  if (!inviterId || inviterId === Number(account.uid)) {
    if (!h.team_id) {
      h.team_id = Number(account.uid);
      h.member_ids = [Number(account.uid)];
      ctx.savePlayer();
    }
    return { team_id: h.team_id };
  }

  const repo = require('../db/repo').getRepo();
  const inviter = await repo.getById(inviterId);
  if (!inviter) {
    ctx.logger.warn(`[HurricaneB] join denied uid=${account.uid}: inviter=${inviterId} not found`);
    return { team_id: 0 };
  }

  const ih = H.ensure(inviter);
  if (!ih.team_id) {
    ih.team_id = Number(inviter.uid);
    ih.member_ids = [Number(inviter.uid)];
    await repo.save(inviter);
  }
  if (!ih.member_ids.includes(Number(account.uid))) {
    if (ih.member_ids.length >= H.MAX_MEMBERS) {
      ctx.logger.warn(`[HurricaneB] join denied uid=${account.uid}: team=${ih.team_id} full`);
      return { team_id: ih.team_id };
    }
    ih.member_ids.push(Number(account.uid));
    await repo.save(inviter);
  }

  h.team_id = ih.team_id;
  h.member_ids = [...ih.member_ids];
  ctx.savePlayer();
  ctx.logger.info(`[HurricaneB] join uid=${account.uid} team=${h.team_id} inviter=${inviterId}`);
  return { team_id: h.team_id };
}

module.exports = { endpoint: 'JoinHurricaneBTeam', reqType: 'CSJoinHurricaneTeamReq', resType: 'CSJoinHurricaneTeamRes', handler };
