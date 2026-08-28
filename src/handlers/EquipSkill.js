/**
 * EquipSkill  (CSEquipSkillReq -> CSEquipSkillRes)  [ref @4441]
 *
 * Applies the requested skill equip to the specified character profile,
 * validates slot bounds, prevents duplicate skills across slots, and
 * atomically synchronizes the active loadout in selected_items.
 */

'use strict';

const { requireAccount, syncSelectedItemsFromProfile } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handleEquipSkill(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const avatarId = reqObj && reqObj.avatar_id;
  const skillId = Number(reqObj && reqObj.skill_id);
  const slotId = Number(reqObj && reqObj.slot_id) || 0;

  if (avatarId == null || !skillId || isNaN(skillId) || skillId <= 0) {
    ctx.logger.warn(`[EquipSkill] Invalid params: avatar=${avatarId} skill=${skillId} slot=${slotId}`);
    return { profiles: (account.profile && account.profile.profiles) || [] };
  }

  // Validate slot bounds (Free Fire character profiles support slots 0 to 3)
  if (slotId < 0 || slotId > 3) {
    ctx.logger.warn(`[EquipSkill] Slot out of bounds: slot=${slotId}`);
    return { profiles: (account.profile && account.profile.profiles) || [] };
  }

  const profiles = (account.profile && account.profile.profiles) || [];
  const prof = profiles.find((p) => String(p.avatar_id) === String(avatarId));

  if (prof) {
    prof.equiped_skills = Array.isArray(prof.equiped_skills) ? prof.equiped_skills : [];

    // Remove the skill from any other slot in this profile to prevent duplicates
    prof.equiped_skills = prof.equiped_skills.filter(
      (s) => Number(s.slot_id) !== slotId && Number(s.skill_id) !== skillId
    );

    // Add or update the designated slot
    prof.equiped_skills.push({ skill_id: skillId, slot_id: slotId });
    prof.equiped_skills.sort((a, b) => Number(a.slot_id) - Number(b.slot_id));

    // If this profile is active, synchronize selected_items immediately
    const isCurrentActive =
      prof.is_selected ||
      (account.selected_items && Number(account.selected_items.avatar_id) === Number(avatarId));

    if (isCurrentActive) {
      syncSelectedItemsFromProfile(account, prof);
    }

    ctx.savePlayer();
    await getRepo().save(account);
    ctx.logger.info(`[EquipSkill] uid=${account.uid} avatar=${avatarId} skill=${skillId} slot=${slotId} isCurrent=${isCurrentActive}`);
  }

  return { profiles };
}

module.exports = {
  endpoint: 'EquipSkill',
  reqType: 'CSEquipSkillReq',
  resType: 'CSEquipSkillRes',
  handler: handleEquipSkill
};
