/**
 * [1.94.1] SelectPet (CSSelectPetReq -> Empty) 0xe4
 * SelectPet (CSSelectPetReq -> Empty)
 * Equips/carries a pet into the lobby and matches.
 */

'use strict';

const { requireAccount } = require('./_shared');
const { PET_DEFINITIONS } = require('../utils/pets');
const { getGroupByAccountId, broadcastGroup, toGroupInfo } = require('../tcp/groups');
const { EGroup } = require('../tcp/protocol');

function handleSelectPet(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const petId = Number(reqObj.pet_id || 0);
  const isSelected = reqObj.is_selected !== false;

  if (!isSelected || petId === 0) {
    account.selected_pet = null;
    account.pet = null;
  } else {
    const petDef = PET_DEFINITIONS.find((p) => p.id === petId) || PET_DEFINITIONS[0];
    const customName = (account.pet_names && account.pet_names[petId]) || petDef.name;
    const skinId = (account.pet_skins && account.pet_skins[petId]) || petDef.skinIds[0];

    const petObj = {
      id: petId,
      name: customName,
      level: 7,
      exp: 99999,
      is_selected: true,
      skin_id: skinId
    };
    account.selected_pet = petObj;
    account.pet = petObj;
  }

  ctx.savePlayer();

  // Sync pet with active squad lobby
  const aid = Number(account.uid || account.account_id || 0);
  const group = getGroupByAccountId(aid);
  if (group) {
    const member = group.members.find((m) => m.account_id === aid);
    if (member) {
      member.pet_info = account.selected_pet ? {
        id: account.selected_pet.id,
        name: account.selected_pet.name,
        level: 7,
        skin_id: account.selected_pet.skin_id
      } : null;
      broadcastGroup(group, EGroup.GROUPINFO, 'GroupInfo', toGroupInfo(group));
    }
  }

  ctx.logger.info(`[pet] SelectPet uid=${account.uid} pet_id=${petId} is_selected=${isSelected}`);
  return {};
}

module.exports = {
  endpoint: 'SelectPet',
  reqType: 'CSSelectPetReq',
  resType: 'Empty',
  handler: handleSelectPet
};
