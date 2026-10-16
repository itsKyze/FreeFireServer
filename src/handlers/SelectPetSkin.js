/**
 * [1.94.1] SelectPetSkin (CSSelectPetSkinReq -> Empty) 0xe9
 * SelectPetSkin (CSSelectPetSkinReq -> Empty)
 * Selects an unlocked skin for a pet.
 */

'use strict';

const { requireAccount } = require('./_shared');
const { getGroupByAccountId, broadcastGroup, toGroupInfo } = require('../tcp/groups');
const { EGroup } = require('../tcp/protocol');

function handleSelectPetSkin(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const petId = Number(reqObj.pet_id || 0);
  const skinId = Number(reqObj.skin_id || 0);

  if (petId && skinId) {
    if (!account.pet_skins) account.pet_skins = {};
    account.pet_skins[petId] = skinId;

    if (account.selected_pet && account.selected_pet.id === petId) {
      account.selected_pet.skin_id = skinId;
      if (account.pet) account.pet.skin_id = skinId;
    }
    ctx.savePlayer();

    // Sync with active squad lobby
    const aid = Number(account.uid || account.account_id || 0);
    const group = getGroupByAccountId(aid);
    if (group) {
      const member = group.members.find((m) => m.account_id === aid);
      if (member && member.pet_info && member.pet_info.id === petId) {
        member.pet_info.skin_id = skinId;
        broadcastGroup(group, EGroup.GROUPINFO, 'GroupInfo', toGroupInfo(group));
      }
    }
  }

  ctx.logger.info(`[pet] SelectPetSkin uid=${account.uid} pet_id=${petId} skin_id=${skinId}`);
  return {};
}

module.exports = {
  endpoint: 'SelectPetSkin',
  reqType: 'CSSelectPetSkinReq',
  resType: 'Empty',
  handler: handleSelectPetSkin
};
