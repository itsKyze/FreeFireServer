/**
 * GetSkills  (-> CSGetSkillListRes)  [ref @6044]
 *
 * Fix v2: collect skill IDs from ALL sources:
 *   1. All equipped skills across every avatar profile (equiped_skills[].skill_id)
 *   2. The selected_items.slots array (the 16-slot HUD skill bar used in-match)
 *   3. Any numeric loadout entries (skill ids stored in selected_items.loadouts)
 *
 * Previously only source #1 was used, so players with skills only in the slot bar
 * (selected_items.slots) had an empty GetSkills response, causing the skill HUD to
 * show no skills even though the player had skills equipped.
 */

'use strict';

const { requireAccount } = require('./_shared');

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const skillSet = new Set();

  // Source 1: skills equipped in any avatar profile
  const profiles = (account.profile && account.profile.profiles) || [];
  for (const p of profiles) {
    for (const s of p.equiped_skills || []) {
      if (s.skill_id != null && Number(s.skill_id) > 0) {
        skillSet.add(Number(s.skill_id));
      }
    }
  }

  // Source 2: the 16-slot HUD skill bar (selected_items.slots)
  // Slots array: index = slotId, value = skill_id (0 = empty)
  const slots = (account.selected_items && Array.isArray(account.selected_items.slots))
    ? account.selected_items.slots
    : [];
  for (const skillId of slots) {
    if (skillId && Number(skillId) > 0) {
      skillSet.add(Number(skillId));
    }
  }

  // Source 3: loadout entries that are skill ids
  const loadouts = (account.selected_items && Array.isArray(account.selected_items.loadouts))
    ? account.selected_items.loadouts
    : [];
  for (const entry of loadouts) {
    const id = typeof entry === 'object' ? (entry.loadout_id || entry.skill_id) : entry;
    if (id && Number(id) > 0) {
      skillSet.add(Number(id));
    }
  }

  const skills = Array.from(skillSet).sort((a, b) => a - b);

  ctx.logger.info(`[GetSkills] uid=${account.uid} count=${skills.length} skills=[${skills.join(',')}]`);
  return { account_id: account.uid, skills };
}

module.exports = {
  endpoint: 'GetSkills',
  reqType: null,
  resType: 'CSGetSkillListRes',
  handler
};
