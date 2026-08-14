/**
 * GetProfiles  (AvatarProfile -> CSGetProfileListRes)
 *
 * Returns the player's character profiles list.
 */

'use strict';

const { requireAccount } = require('./_shared');

const BLOCKED_AVATARS = [102000008];

function handleGetProfiles(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const all = (account.profile && account.profile.profiles) || [];
  const filtered = all.filter((p) => {
    const avatarId = p.avatar_id || 0;
    const skillId =
      p.equiped_skills && p.equiped_skills[0] ? p.equiped_skills[0].skill_id || 0 : 0;
    return !BLOCKED_AVATARS.includes(avatarId) && !BLOCKED_AVATARS.includes(skillId);
  });

  // Ensure exactly one profile is flagged selected
  if (filtered.length && !filtered.some((p) => p.is_selected)) {
    filtered[0].is_selected = true;
    ctx.savePlayer();
  }

  return { profiles: filtered };
}

module.exports = {
  endpoint: 'GetProfiles',
  reqType: null,
  resType: null,
  handler: handleGetProfiles
};
