'use strict';

const { getRepo } = require('../db/repo');
const { selectedProfile, buildAvatarProfile, ensureCharacterSkillProgression } = require('./_shared');

async function accountFromToken(ctx) {
  const auth = (ctx.req && ctx.req.headers && ctx.req.headers.authorization) || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  return token ? getRepo().getByToken(token) : null;
}

async function handler(req, ctx) {
  const account = ctx.account || await accountFromToken(ctx);
  if (!account) return {};

  if (ensureCharacterSkillProgression(account)) ctx.savePlayer();
  const profiles = (account.profile && account.profile.profiles) || [];
  const active = selectedProfile(account);
  const profile = active ? buildAvatarProfile(active) : {
    avatar_id: 102000001,
    unlocked_level: 1,
    skin_color: 1,
    clothes: [],
    equiped_skills: [],
    is_selected: true
  };

  const skills = new Set();
  for (const p of profiles) {
    for (const s of (p && p.equiped_skills) || []) {
      const id = Number(s && s.skill_id || 0);
      if (id > 0) skills.add(id);
    }
  }
  for (const id of (account.selected_items && account.selected_items.loadouts) || []) {
    if (Number(id) > 0) skills.add(Number(id));
  }

  // IMPORTANT: LoginProfileRes has no portable pet_info field in this build.
  // Pets are returned through the dedicated pet endpoints.
  return {
    profile_res: { profiles: profiles.map(buildAvatarProfile) },
    avatar_id: profile.avatar_id,
    clothes: profile.clothes,
    skin_color: profile.skin_color,
    unlocked_level: profile.unlocked_level,
    equiped_skills: profile.equiped_skills,
    skill_res: {
      account_id: account.uid,
      skills: Array.from(skills).sort((a, b) => a - b)
    }
  };
}

module.exports = {
  endpoint: 'LoginGetProfile',
  reqType: 'Empty',
  resType: 'LoginProfileRes',
  handler
};
