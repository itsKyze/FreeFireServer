/**
 * [1.94.1] GetPetList (None -> CSGetPetListRes) 0xe3
 * GetPetList (CSGetPetListReq -> CSGetPetListRes)
 * Returns all pets, skins, actions, and skills unlocked at max level.
 */

'use strict';

const { requireAccount } = require('./_shared');
const { getAllPets, getAllPetSkins, getAllPetActions, getAllPetSkills } = require('../utils/pets');

function handleGetPetList(reqObj, ctx) {
  const account = requireAccount(ctx);

  const pets = getAllPets(account);
  const skins = getAllPetSkins(account);
  const actions = getAllPetActions();
  const skills = getAllPetSkills();

  ctx.logger.info(`[pet] GetPetList uid=${account ? account.uid : 0} count=${pets.length}`);

  return {
    pets,
    skins,
    actions,
    skills
  };
}

module.exports = {
  endpoint: 'GetPetList',
  reqType: null,
  resType: 'CSGetPetListRes',
  handler: handleGetPetList
};
