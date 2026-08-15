/**
 * GetAds  (Empty -> CSGetAdvertRes)
 */

'use strict';

const { requireAccount } = require('./_shared');

const ADVERT_ITEMS = [
  {
    id: 20190712,
    type: 25,
    sort_id: 2,
    language: 'default',
    advertisment_url: 'OB17/Installment/Tutorial2BR_pt.png',
    ad_start_time: 1553050800,
    ad_end_time: 2147483647
  },
  {
    id: 20210201,
    type: 59, // AdType_AdType_LEGEND_CLOTH_BG
    sort_id: 1,
    language: 'default',
    advertisment_url: 'UI/LegendCloth/LegendCloth_Bg',
    ad_start_time: 1553050800,
    ad_end_time: 2147483647
  },
  {
    id: 20210202,
    type: 64, // AdType_AdType_LEGEND_CLOTH_PICK_ITEM_BG
    sort_id: 1,
    language: 'default',
    advertisment_url: 'UI/LegendCloth/LegendCloth_Pick_Item_Bg',
    ad_start_time: 1553050800,
    ad_end_time: 2147483647
  }
];

function handleGetAds(reqObj, ctx) {
  if (!requireAccount(ctx)) return {};
  return { advert_items: ADVERT_ITEMS };
}

module.exports = {
  endpoint: 'GetAds',
  reqType: 'Empty',
  resType: 'CSGetAdvertRes',
  handler: handleGetAds
};
