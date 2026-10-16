/**
 * [1.94.1] GetPetSkins (None -> CSGetPetListRes) 0xe7
 */
'use strict';

function handler(reqObj, ctx) {
  const account = ctx.account;
  if (!account) return {};

  const pets = (account.pets && account.pets.length) ? account.pets : [];
  const petList = pets.map((pet) => ({
    id: pet.id || 0,
    name: pet.name || '',
    level: pet.level || 1,
    exp: pet.exp || 0,
    is_selected: !!pet.is_selected,
    skin_id: pet.skin_id || 0,
    actions: pet.action_ids || pet.actions || [],
    skills: (pet.skills || []).map((s) => ({
      skill_id: s.skill_id || 0,
      skill_level: s.skill_level || 1
    }))
  }));
  const skins = [];
  for (const pet of pets) {
    for (const skin of pet.skins || []) {
      skins.push({ pet_id: pet.id, skin_id: skin.skin_id || 0, is_selected: !!skin.is_selected });
    }
  }
  return { pets: petList, skins };
}

module.exports = {
  endpoint: 'GetPetSkins',
  reqType: null,
  resType: 'CSGetPetListRes',
  handler
};
