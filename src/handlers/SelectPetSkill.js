/**
 * [1.94.1] SelectPetSkill (CSSelectPetSkillReq -> Empty) 0x14d
 * SelectPetSkill (CSSelectPetSkillReq -> Empty)
 * Selects an unlocked pet skill for a pet.
 */

'use strict';

const { requireAccount } = require('./_shared');

function handleSelectPetSkill(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const petId = Number(reqObj.pet_id || 0);
  const skillId = Number(reqObj.skill_id || 0);

  if (petId && skillId) {
    if (!account.pet_skills) account.pet_skills = {};
    account.pet_skills[petId] = skillId;

    if (account.selected_pet && account.selected_pet.id === petId) {
      account.selected_pet.skills = [{ skill_id: skillId, skill_level: 3 }];
    }
    if (account.pet && account.pet.id === petId) {
      account.pet.skills = [{ skill_id: skillId, skill_level: 3 }];
    }

    ctx.savePlayer();
  }

  ctx.logger.info(`[pet] SelectPetSkill uid=${account.uid} pet_id=${petId} skill_id=${skillId}`);
  return {};
}

module.exports = {
  endpoint: 'SelectPetSkill',
  reqType: 'CSSelectPetSkillReq',
  resType: 'Empty',
  handler: handleSelectPetSkill
};
