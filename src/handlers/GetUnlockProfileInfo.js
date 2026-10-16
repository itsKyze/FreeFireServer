/**
 * GetUnlockProfileInfo (-> CSGetUnlockProfileInfoRes)
 *
 * Supplies the character level-up table used by the 1.69.1 profile UI.
 */
'use strict';

const { requireAccount, characterSkillBase } = require('./_shared');

function int(v, fallback = 0) {
  const n = Number(v);
  return Number.isInteger(n) ? n : fallback;
}

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return { infos: [] };

  const profiles = (account.profile && account.profile.profiles) || [];
  const infos = [];

  for (const p of profiles) {
    const avatarId = int(p && p.avatar_id, 0);
    if (!avatarId) continue;
    if (characterSkillBase(avatarId) == null) continue;

    // Advertise the complete 1..6 progression. The server itself accepts only
    // levels 1..6 and never trusts a client-supplied price.
    for (let level = 1; level <= 6; level += 1) {
      infos.push({
        avatar_id: avatarId,
        level,
        debris_count: 0,
        coins: 0,
        gems: 0
      });
    }
  }

  ctx.logger.info(`[GetUnlockProfileInfo] uid=${account.uid} infos=${infos.length}`);
  return { infos };
}

module.exports = {
  endpoint: 'GetUnlockProfileInfo',
  reqType: null,
  resType: 'CSGetUnlockProfileInfoRes',
  handler
};
