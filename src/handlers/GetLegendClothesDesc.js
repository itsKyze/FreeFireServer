/**
 * GetLegendClothesDesc (CSGetLegendClothesDescReq -> CSGetLegendClothesDescRes)
 *
 * Handler for the Legendary Outfits (Legend Clothes Vault / Evolution Clothes)
 * configuration and unlock levels descriptor.
 */

'use strict';

// Definitions for Legend Clothes Sets and their unlock progression
const LEGEND_CLOTHES_DATA = [
  // Set 1: Cobra Rage
  {
    set_id: 1,
    unlock_level: 1,
    legend_cloth_id: 214000001,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90001,
    unlock_booyah_emote: 90002,
    arrive_anim_id: 1001
  },
  {
    set_id: 1,
    unlock_level: 2,
    legend_cloth_id: 214000002,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90001,
    unlock_booyah_emote: 90002,
    arrive_anim_id: 1001
  },
  {
    set_id: 1,
    unlock_level: 3,
    legend_cloth_id: 214000003,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90001,
    unlock_booyah_emote: 90002,
    arrive_anim_id: 1001
  },
  {
    set_id: 1,
    unlock_level: 4,
    legend_cloth_id: 214000004,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90001,
    unlock_booyah_emote: 90002,
    arrive_anim_id: 1001
  },

  // Set 2: Rampage New Dawn (Nebula Grandmaster)
  {
    set_id: 2,
    unlock_level: 1,
    legend_cloth_id: 214000005,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90003,
    unlock_booyah_emote: 90004,
    arrive_anim_id: 1002
  },
  {
    set_id: 2,
    unlock_level: 2,
    legend_cloth_id: 214000006,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90003,
    unlock_booyah_emote: 90004,
    arrive_anim_id: 1002
  },
  {
    set_id: 2,
    unlock_level: 3,
    legend_cloth_id: 214000007,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90003,
    unlock_booyah_emote: 90004,
    arrive_anim_id: 1002
  },
  {
    set_id: 2,
    unlock_level: 4,
    legend_cloth_id: 214000008,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90003,
    unlock_booyah_emote: 90004,
    arrive_anim_id: 1002
  },

  // Set 3: Booyah Day 2021 (Alpha Flameborn)
  {
    set_id: 3,
    unlock_level: 1,
    legend_cloth_id: 214000009,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90005,
    unlock_booyah_emote: 90006,
    arrive_anim_id: 1003
  },
  {
    set_id: 3,
    unlock_level: 2,
    legend_cloth_id: 214000010,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90005,
    unlock_booyah_emote: 90006,
    arrive_anim_id: 1003
  },
  {
    set_id: 3,
    unlock_level: 3,
    legend_cloth_id: 214000011,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90005,
    unlock_booyah_emote: 90006,
    arrive_anim_id: 1003
  },
  {
    set_id: 3,
    unlock_level: 4,
    legend_cloth_id: 214000012,
    cdt_type: 0,
    cdt_value: 0,
    unlock_lead_emote: 90005,
    unlock_booyah_emote: 90006,
    arrive_anim_id: 1003
  }
];

function handleGetLegendClothesDesc(reqObj, ctx) {
  ctx.logger.info(`GetLegendClothesDesc legend_cloth_id=${reqObj && reqObj.legend_cloth_id}`);
  
  if (reqObj && reqObj.legend_cloth_id) {
    const filtered = LEGEND_CLOTHES_DATA.filter(
      (item) => item.legend_cloth_id === reqObj.legend_cloth_id || item.set_id === reqObj.legend_cloth_id
    );
    if (filtered.length > 0) {
      return { legend_clothes: filtered };
    }
  }

  return { legend_clothes: LEGEND_CLOTHES_DATA };
}

module.exports = {
  endpoint: 'GetLegendClothesDesc',
  reqType: 'CSGetLegendClothesDescReq',
  resType: 'CSGetLegendClothesDescRes',
  handler: handleGetLegendClothesDesc
};
