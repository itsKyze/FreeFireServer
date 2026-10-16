'use strict';

const { requireAccount, buildSelectedItems } = require('./_shared');

/**
 * Persist the backpack that is marked "show in lobby". 1.69.1 carries this
 * as SelectedItems.game_bag_show (field 13); it is independent from weapon
 * showcase items and therefore must not overwrite selected_items.shows/slots.
 */
function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const bagId = Number(reqObj && reqObj.game_bag_id || 0);
  if (!Number.isSafeInteger(bagId) || bagId < 0) {
    ctx.ret = 2;
    return { items: buildSelectedItems(account) };
  }

  account.selected_items = account.selected_items || {};
  // Keep both representations. 1.69.1 has builds that read the selected
  // backpack from SelectedItems.game_bag_show, while the match/personal
  // handoff may still use the legacy AccountInfoBasic.game_bag_show field.
  account.selected_items.game_bag_show = bagId;
  account.game_bag_show = bagId;
  ctx.savePlayer();

  ctx.logger.info(`[ChooseGameBagShow] uid=${account.uid} game_bag_show=${bagId}`);
  return { items: buildSelectedItems(account) };
}

module.exports = {
  endpoint: 'ChooseGameBagShow',
  reqType: 'CSChooseGameBagShowReq',
  resType: 'CSGetSelectedItemsRes',
  handler
};
