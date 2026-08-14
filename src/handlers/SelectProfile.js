/**
 * SelectProfile (CSSelectProfileReq -> CSSelectProfileRes)
 *
 * Selects a character (avatar_id) in real-time, synchronizes the player's active
 * avatar, clothes, and equipped skills, saves to DB, and returns the selected profile
 * so the game UI updates immediately.
 */

'use strict';

const { requireAccount, syncSelectedItemsFromProfile } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handleSelectProfile(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const selectedId = Number(reqObj && reqObj.avatar_id);
  const profiles = (account.profile && account.profile.profiles) || [];

  let selected = null;
  for (const profile of profiles) {
    const isSel = Number(profile.avatar_id) === selectedId;
    profile.is_selected = isSel;
    if (isSel) selected = profile;
  }

  if (!selected) {
    ctx.logger.warn(`[SelectProfile] avatar not found: ${selectedId}`);
    return {};
  }

  syncSelectedItemsFromProfile(account, selected);
  ctx.savePlayer();
  await getRepo().save(account);
  ctx.logger.info(`[SelectProfile] uid=${account.uid} avatar_id=${selectedId} level=${selected.unlocked_level}`);

  return {
    profile: {
      avatar_id: selected.avatar_id || 0,
      unlocked_level: selected.unlocked_level || 1,
      skin_color: selected.skin_color || 0,
      clothes: selected.clothes || [],
      equiped_skills: (selected.equiped_skills || []).map((s) => ({
        slot_id: s.slot_id || 0,
        skill_id: s.skill_id || 0
      })),
      is_selected: true
    }
  };
}

module.exports = {
  endpoint: 'SelectProfile',
  reqType: 'CSSelectProfileReq',
  resType: 'CSSelectProfileRes',
  handler: handleSelectProfile
};
