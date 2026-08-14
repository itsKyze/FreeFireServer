/**
 * LoginGetProfile  (Empty -> LoginProfileRes)  [public LoginGet*]
 *
 * Ported from ported_5.js (handleLoginGetProfile).
 * reference: build_login_profile_protobuf @ htpp.py:2581.
 */

'use strict';

const { getRepo } = require('../db/repo');

// LoginGet* endpoints are public (router does not attach ctx.account), so
// resolve the player from the Bearer token ourselves, mirroring the reference.
async function accountFromToken(ctx) {
  const auth = (ctx.req && ctx.req.headers['authorization']) || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  return token ? getRepo().getByToken(token) : null;
}

async function handleLoginGetProfile(reqObj, ctx) {
  const account = ctx.account || (await accountFromToken(ctx));
  if (!account) return {}; // reference returns 401/404; we respond benignly.

  const profiles = (account.profile && account.profile.profiles) || [];

  // Collect all skills (predefined list + account's equipped skills)
  const { ALL_CHARACTER_SKILLS } = require('./GetSkills');
  const skillSet = new Set(ALL_CHARACTER_SKILLS || []);
  for (const p of profiles) {
    for (const s of p.equiped_skills || []) {
      if (s.skill_id > 0) skillSet.add(s.skill_id);
    }
  }
  const loadouts = (account.selected_items && account.selected_items.loadouts) || [];
  for (const l of loadouts) {
    if (typeof l === 'number' && l > 0) skillSet.add(l);
  }
  const skills = Array.from(skillSet).sort((a, b) => a - b);

  const pet = account.pet || {};

  // Ensure every profile has unlocked_level=8 and all 4 slots pre-opened
  // so the character skill screen never shows lock icons.
  const FULL_SLOTS = [
    { slot_id: 0, skill_id: 0 },
    { slot_id: 1, skill_id: 0 },
    { slot_id: 2, skill_id: 0 },
    { slot_id: 3, skill_id: 0 }
  ];
  for (const p of profiles) {
    if ((p.unlocked_level || 1) < 8) p.unlocked_level = 8;
    if (!Array.isArray(p.equiped_skills)) p.equiped_skills = [];
    // Add missing slots (preserve existing skill assignments)
    for (const slot of FULL_SLOTS) {
      const exists = p.equiped_skills.some((s) => Number(s.slot_id) === slot.slot_id);
      if (!exists) p.equiped_skills.push({ slot_id: slot.slot_id, skill_id: slot.skill_id });
    }
  }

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
