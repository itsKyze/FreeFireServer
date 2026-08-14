/**
 * UnlockSkillSlot  (CSUnlockSkillSlotReq -> CSUnlockSkillSlotRes)
 *
 * Ported from ported_0.js (handleUnlockSkillSlot). reference:
 * handle_UnlockSkillSlot @ htpp.py:6211 — empty stub. We echo the caller's
 * profiles back so the client can refresh its avatar roster.
 */

'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const avatarId = Number((reqObj && reqObj.avatar_id) || 0);
  const slotId = Number((reqObj && reqObj.slot_id) || 1);

  if (!account.profile) account.profile = { profiles: [] };
  const profiles = account.profile.profiles || [];
  let prof = avatarId ? profiles.find((p) => p && Number(p.avatar_id) === avatarId) : (profiles.find((p) => p && p.is_selected) || profiles[0]);

  if (!prof && avatarId) {
    prof = {
      avatar_id: avatarId,
      unlocked_level: 1,
      skin_color: 5,
      clothes: [],
      equiped_skills: [],
      is_selected: true
    };
    profiles.push(prof);
  }

  if (prof) {
    if (!prof.equiped_skills) prof.equiped_skills = [];
    const hasSlot = prof.equiped_skills.some((s) => s && Number(s.slot_id) === slotId);
    if (!hasSlot) {
      prof.equiped_skills.push({ slot_id: slotId, skill_id: 0 });
    }
    // Slot thresholds: slot0=lv1, slot1=lv2, slot2=lv4, slot3=lv6
    // Always grant lv8 so all 4 slots are immediately unlocked visually.
    const SLOT_LEVEL = [1, 2, 4, 6];
    const needed = SLOT_LEVEL[slotId] || 8;
    if ((prof.unlocked_level || 1) < needed) {
      prof.unlocked_level = needed;
    }
    // Always ensure max unlock so character screen shows no lock icons
    if ((prof.unlocked_level || 1) < 8) {
      prof.unlocked_level = 8;
    }
    await getRepo().save(account);
    ctx.logger.info(`[UnlockSkillSlot] uid=${account.uid} avatar=${prof.avatar_id} slot=${slotId} level=${prof.unlocked_level}`);
  }

  return { profiles };
}

module.exports = {
  endpoint: 'UnlockSkillSlot',
  reqType: 'CSUnlockSkillSlotReq',
  resType: 'CSUnlockSkillSlotRes',
  handler
};
