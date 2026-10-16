'use strict';
const { requireAccount, normalizePets, petListResponse } = require('./_pet');
function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return { pets: [], skins: [], actions: [], skills: [] };
  const state = normalizePets(account);
  if (state.changed && ctx.savePlayer) ctx.savePlayer();
  const result = petListResponse(account);
  ctx.logger.info(`[GetPetList] uid=${account.uid} pets=${result.pets.length} skins=${result.skins.length} selected=${state.selected ? state.selected.id : 0}`);
  return result;
}
module.exports = { endpoints: [
  { endpoint:'GetPetList', reqType:'Empty', resType:'CSGetPetListRes', handler },
  { endpoint:'GetPetsList', reqType:'Empty', resType:'CSGetPetListRes', handler }
] };
