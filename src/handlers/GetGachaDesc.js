'use strict';
const { CHESTS } = require('./_gachaData');

function publicChest(c) {
  const { items, jackpot, item_list_with_jackpot, ...chest } = c;
  return chest;
}

function handler(req, ctx) {
  ctx.logger.info(`[gacha] GetGachaDesc chests=${CHESTS.map(x => x.chest_id).join(',')}`);
  return {
    gacha_desc_list: CHESTS.map(c => ({
      chest_id: c.chest_id,
      chest_type: publicChest(c),
      item_list_with_jackpot: c.item_list_with_jackpot
    }))
  };
}

module.exports = {
  endpoint: 'GetGachaDesc',
  reqType: null,
  resType: 'CSGetGachaDescRes',
  handler
};
