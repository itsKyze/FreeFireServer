/**
 * GetSkills  (-> CSGetSkillListRes)  [ref @6044]
 *
 * Returns the player's full list of unlocked and available character skills.
 * Provides all active and passive skills in Free Fire (Kelly, Andrew, Alok,
 * Hayato, Chrono, Moco, Maxim, Antonio, Jota, Skyler, Dimitri, Tatsuya, Orion, etc.)
 * so the player can equip, link, and combine skills across all characters and see
 * full in-game skill HUDs (active skill button + passive ability icons).
 */

'use strict';

const { requireAccount } = require('./_shared');

// Comprehensive catalogue of Free Fire character skills (Active + Passive):
const ALL_CHARACTER_SKILLS = [
  106,   // Olivia (Healing Touch)
  206,   // Andrew (Armor Specialist)
  306,   // Ford (Iron Will)
  406,   // Kelly (Dash)
  506,   // Nikita (Firearms Expert)
  606,   // Misha (Afterburner)
  706,   // Misha (Afterburner)
  806,   // Maxim (Gluttony)
  906,   // Kla (Muay Thai)
  1006,  // Paloma (Arms-dealing)
  1106,  // Miguel (Crazy Slayer)
  1206,  // Caroline (Agility)
  1306,  // Antonio (Gangster's Spirit)
  1406,  // Moco (Hacker's Eye)
  1506,  // Hayato (Bushido)
  1606,  // Laura (Sharp Shooter)
  1706,  // Laura (Sharp Shooter)
  1806,  // Rafael (Dead Silent)
  1906,  // A124 (Thrill of Battle)
  2006,  // Alok (Drop the Beat - Active)
  2106,  // Notora (Racer's Blessing)
  2206,  // Alvaro (Art of Demolition)
  2306,  // Steffie (Painted Refuge - Active)
  2406,  // Jota (Sustained Raids)
  2506,  // Kapella (Healing Song)
  2606,  // Luqueta (Hat Trick)
  2706,  // Hayato Firebrand (Art of Blades)
  2806,  // Kelly The Swift (Deadly Velocity)
  2906,  // Dasha (Partying On)
  3006,  // Chrono (Time Turner - Active)
  3106,  // Shirou (Damage Delivered)
  3206,  // Skyler (Riptide Rhythm - Active)
  3306,  // Xayne (Xtreme Encounter - Active)
  3406,  // D-Bee (Bullet Beats)
  3506,  // Thiva (Vital Vibes)
  3606,  // Dimitri (Healing Heartbeat - Active)
  3806,  // Otho (Memory Mist)
  3906,  // Leon (Buzzer Beater)
  4006,  // Nairi (Ice Iron)
  4106,  // Kenta (Swordsman's Wrath - Active)
  4206,  // J.Biebs (Silent Sentinel)
  4306,  // Tatsuya (Rebel Rush - Active)
  4406,  // Luna (Fight or Flight)
  4506,  // Santino (Shape Splitter - Active)
  4606,  // Orion (Crimson Crush - Active)
  4706,  // Alok Awakened
  4806,  // Sonia (Nano Lifeshield)
  4906,  // Suzy (Money Mark)
  5006   // Ignis (Flame Mirage - Active)
];

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const skillSet = new Set(ALL_CHARACTER_SKILLS);

  // Also include any custom skill IDs from account profiles
  const profiles = (account.profile && account.profile.profiles) || [];
  for (const p of profiles) {
    for (const s of p.equiped_skills || []) {
      if (s.skill_id != null && Number(s.skill_id) > 0) {
        skillSet.add(Number(s.skill_id));
      }
    }
  }

  // Include slots
  const slots = (account.selected_items && Array.isArray(account.selected_items.slots))
    ? account.selected_items.slots
    : [];
  for (const skillId of slots) {
    if (skillId && Number(skillId) > 0) {
      skillSet.add(Number(skillId));
    }
  }

  const skills = Array.from(skillSet).sort((a, b) => a - b);

  ctx.logger.info(`[GetSkills] uid=${account.uid} count=${skills.length}`);
  return { account_id: account.uid, skills };
}

module.exports = {
  endpoint: 'GetSkills',
  reqType: null,
  resType: 'CSGetSkillListRes',
  handler,
  ALL_CHARACTER_SKILLS
};
