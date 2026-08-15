/**
 * GetLegendClothesDesc (CSGetLegendClothesDescReq -> CSGetLegendClothesDescRes)
 *
 * Handler for the Legendary Outfits (Legend Clothes Vault / Evolution Clothes)
 * configuration and unlock levels descriptor.
 */

'use strict';

// Definitions for Legend Clothes Sets and their unlock progression
// Maps both numeric set_id and full item ID ranges for all legendary outfits
const SET_DEFS = [
  { setId: 214000000, startId: 214000001, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1001 },
  { setId: 214000001, startId: 214000001, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1001 },
  { setId: 214000005, startId: 214000005, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1002 },
  { setId: 214000009, startId: 214000009, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1003 },
  { setId: 214000013, startId: 214000013, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1004 },
  { setId: 214000017, startId: 214000017, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1005 },
  { setId: 214000021, startId: 214000021, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1006 },
  { setId: 214000025, startId: 214000025, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1007 },
  { setId: 214000029, startId: 214000029, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1008 },
  { setId: 214000033, startId: 214000033, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1009 },
  { setId: 214000037, startId: 214000037, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1010 },
  { setId: 214000045, startId: 214000045, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1011 },
  { setId: 214000049, startId: 214000049, count: 4, leadEmote: 909000048, booyahEmote: 909000015, arriveAnim: 1012 }
];

const LEGEND_CLOTHES_DATA = [];

for (const def of SET_DEFS) {
  for (let lvl = 1; lvl <= def.count; lvl++) {
    const clothId = def.startId + (lvl - 1);
    LEGEND_CLOTHES_DATA.push({
      set_id: def.setId,
      unlock_level: lvl,
      legend_cloth_id: clothId,
      cdt_type: 0, // LegendClothCdtType_NONE
      cdt_value: 0,
      unlock_lead_emote: def.leadEmote,
      unlock_booyah_emote: def.booyahEmote,
      arrive_anim_id: def.arriveAnim
    });
  }
}

function handleGetLegendClothesDesc(reqObj, ctx) {
  const reqId = reqObj && reqObj.legend_cloth_id;
  ctx.logger.info(`GetLegendClothesDesc legend_cloth_id=${reqId}`);

  if (reqId) {
    const filtered = LEGEND_CLOTHES_DATA.filter(
      (item) => item.legend_cloth_id === reqId || item.set_id === reqId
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
