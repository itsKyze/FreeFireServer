/**
 * LoginGetProfile (Empty -> LoginProfileRes)
 */

'use strict';

const { getRepo } = require('../db/repo');

async function accountFromToken(ctx) {
  const auth = (ctx.req && ctx.req.headers['authorization']) || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  return token ? getRepo().getByToken(token) : null;
}

async function handleLoginGetProfile(reqObj, ctx) {
  const account = ctx.account || (await accountFromToken(ctx));
  if (!account) return {};

  const profiles = (account.profile && account.profile.profiles) || [];

  // Collect all skills
  const { ALL_CHARACTER_SKILLS } = require('./GetSkills');
  const skillSet = new Set(ALL_CHARACTER_SKILLS || []);
  for (const p of profiles) {
    for (const s of p.equiped_skills || []) {
      if (s && s.skill_id > 0) skillSet.add(s.skill_id);
    }
  }
  const loadouts = (account.selected_items && account.selected_items.loadouts) || [];
  for (const l of loadouts) {
    if (typeof l === 'number' && l > 0) skillSet.add(l);
  }
  const skills = Array.from(skillSet).sort((a, b) => a - b);

  const pet = account.pet || {};

  return {
    profile_res: { profiles },
    skill_res: { account_id: account.uid, skills },
    pet_info: {
      id: pet.id || 0,
      name: pet.name || '',
      level: pet.level || 0,
      exp: pet.exp || 0,
      is_selected: !!pet.is_selected
    }
  };
}

module.exports = {
  endpoint: 'LoginGetProfile',
  reqType: 'Empty',
  resType: 'LoginProfileRes',
  handler: handleLoginGetProfile
};
