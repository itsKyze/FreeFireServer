/**
 * SaveFittingSlot (CSSaveFittingSlotReq -> CSSaveFittingSlotRes)
 *
 * Saves an outfit preset (clothes item IDs) to a specific fitting room slot.
 * Called when the player saves their outfit configuration in the Fitting Room UI.
 */

'use strict';

const { requireAccount } = require('./_shared');

function handleSaveFittingSlot(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const slotId = reqObj && reqObj.slot_id;
  const itemIds = (reqObj && Array.isArray(reqObj.item_ids)) ? reqObj.item_ids : [];

  if (!slotId) {
    ctx.logger.warn('SaveFittingSlot: no slot_id provided');
    return {};
  }

  if (!account.fitting_slots) account.fitting_slots = {};
  account.fitting_slots[slotId] = { item_ids: itemIds };
  ctx.savePlayer();

  ctx.logger.info(`SaveFittingSlot uid=${account.uid} slot=${slotId} items=${itemIds.length}`);

  return {
    slot_id: slotId,
    item_ids: itemIds
  };
}

module.exports = {
  endpoint: 'SaveFittingSlot',
  reqType: 'CSSaveFittingSlotReq',
  resType: 'CSSaveFittingSlotRes',
  handler: handleSaveFittingSlot
};
