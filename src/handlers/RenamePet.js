/**
 * [1.94.1] RenamePet (CSRenamePetReq -> CSRenameRes) 0xe6
 * RenamePet  (CSRenamePetReq -> CSRenameRes)  [ref @7672]
 *
 * Ported from ported_1.js (handleRenamePet). Reference is an empty stub; echo
 * back the requested pet id + name.
 */

const { requireAccount } = require('./_shared');

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  const petId = Number((reqObj && reqObj.pet_id) || 0);
  const name = String((reqObj && reqObj.name) || '').trim();

  if (account && petId && name) {
    if (!account.pet_names) account.pet_names = {};
    account.pet_names[petId] = name;
    if (account.selected_pet && account.selected_pet.id === petId) {
      account.selected_pet.name = name;
    }
    if (account.pet && account.pet.id === petId) {
      account.pet.name = name;
    }
    ctx.savePlayer();
  }

  ctx.logger.info(`[pet] RenamePet uid=${account ? account.uid : 0} pet_id=${petId} name=${name}`);
  return {
    pet_id: petId,
    name: name
  };
}

module.exports = {
  endpoint: 'RenamePet',
  reqType: 'CSRenamePetReq',
  resType: 'CSRenameRes',
  handler
};
