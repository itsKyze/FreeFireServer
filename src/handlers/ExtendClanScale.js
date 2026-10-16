'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const clanId = Number(reqObj?.clan_id || account.clan_id || account.clan?.id || 0);
  if (!clanId) return {};

  const clan = await getRepo().getClanById(clanId);
  if (!clan || Number(clan.owner_id) !== Number(account.uid)) {
    ctx.ret = 2;
    return {};
  }

  const result = await getRepo().extendClanScale(clanId, Number(account.uid));
  if (!result) return {};

  // Keep local state in sync so the same session immediately sees the new cap.
  account.clan_capacity = result.capacity;
  if (!account.clan || typeof account.clan !== 'object') account.clan = {};
  account.clan.capacity = result.capacity;
  ctx.savePlayer();

  ctx.logger.info(
    `[ExtendClanScale] uid=${account.uid} clan=${clanId} capacity=${result.capacity} times=${result.extended_times}`
  );

  return {
    clan_id: clanId,
    capacity: result.capacity,
    extended_times: result.extended_times
  };
}

module.exports = {
  endpoint: 'ExtendClanScale',
  reqType: 'CSClanIDReq',
  resType: 'CSExtendClanScaleRes',
  handler
};
