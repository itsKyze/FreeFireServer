/**
 * UnlockProfile (CSUnlockProfileReq -> CSUnlockProfileRes)
 *
 * Character level-up for the 1.69.1 AvatarProfile screen.
 * The character's own slot-0 skill follows unlocked_level:
 *   base+1 -> base+2 -> ... -> base+6
 * Passive slots 1..3 are not rewritten when another character is levelled.
 */
'use strict';

const {
  requireAccount,
  selectedProfile,
  buildAvatarProfile,
  syncSelectedItemsFromProfile,
  ensureCharacterSkillProgression,
  characterSkillId
} = require('./_shared');

function int(v, fallback = 0) {
  const n = Number(v);
  return Number.isInteger(n) ? n : fallback;
}

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  ensureCharacterSkillProgression(account);

  const avatarId = int(reqObj && reqObj.avatar_id, 0);
  const requestedLevel = int(reqObj && reqObj.unlock_level, 0);
  const profiles = (account.profile && account.profile.profiles) || [];
  const profile = profiles.find((p) => int(p && p.avatar_id) === avatarId);

  if (!profile) {
    ctx.ret = 1;
    return { affected_profiles: [], award_items: [] };
  }

  const oldLevel = Math.max(1, Math.min(6, int(profile.unlocked_level, 1)));
  if (requestedLevel < 1 || requestedLevel > 6 || requestedLevel < oldLevel) {
    ctx.ret = 1;
    ctx.logger.warn(
      `[UnlockProfile] invalid level uid=${account.uid} avatar=${avatarId} ` +
      `old=${oldLevel} requested=${requestedLevel}`
    );
    return { affected_profiles: [buildAvatarProfile(profile)], award_items: [] };
  }

  const level = requestedLevel;
  profile.unlocked_level = level;
  if (!Array.isArray(profile.equiped_skills)) profile.equiped_skills = [];

  let slot0 = profile.equiped_skills.find((s) => int(s && s.slot_id) === 0);
  if (!slot0) {
    slot0 = { slot_id: 0, skill_id: 0 };
    profile.equiped_skills.unshift(slot0);
  }

  // Only the skill belonging to this avatar is levelled here. Equipped passive
  // skills from other characters retain their own levels.
  const canonical = characterSkillId(avatarId, level);
  if (canonical > 0) slot0.skill_id = canonical;

  profile.equiped_skills.sort((a, b) => int(a && a.slot_id) - int(b && b.slot_id));

  const active = selectedProfile(account);
  if (active && int(active.avatar_id) === avatarId) {
    syncSelectedItemsFromProfile(account, active);
  }

  ctx.savePlayer();
  ctx.logger.info(
    `[UnlockProfile] uid=${account.uid} avatar=${avatarId} level=${level} old=${oldLevel} ` +
    `slot0=${slot0.skill_id || 0}`
  );

  return {
    affected_profiles: [buildAvatarProfile(profile)],
    award_items: []
  };
}

module.exports = {
  endpoint: 'UnlockProfile',
  reqType: 'CSUnlockProfileReq',
  resType: 'CSUnlockProfileRes',
  handler
};
