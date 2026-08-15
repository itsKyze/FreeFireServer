/**
 * GetUnlockedFittingSlots (null -> CSGetUnlockedFittingSlotsRes)
 *
 * Returns all unlocked outfit preset slots for the player.
 * The Fitting Room feature (SwitchFunc_FITTING_ROOM=82) requires this endpoint
 * to load the player's saved outfit configurations (slot 1, slot 2, etc.).
 */

'use strict';

const { requireAccount } = require('./_shared');

// Default slots pre-unlocked for all players (slot 1 & 2 free, slot 3+ paid)
const DEFAULT_UNLOCKED_SLOTS = [1, 2, 3, 4, 5];

function handleGetUnlockedFittingSlots(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return { fitting_slot: [] };

  if (!account.fitting_slots) {
    account.fitting_slots = {};
    ctx.savePlayer();
  }

  const result = DEFAULT_UNLOCKED_SLOTS.map((slotId) => {
    const saved = account.fitting_slots[slotId];
    return {
      slot_id: slotId,
      item_ids: (saved && Array.isArray(saved.item_ids)) ? saved.item_ids : [],
      invalid_item_ids: []
    };
  });

  ctx.logger.info(`GetUnlockedFittingSlots uid=${account.uid} slots=${result.length}`);
  return { fitting_slot: result };
}

module.exports = {
  endpoint: 'GetUnlockedFittingSlots',
  reqType: null,
  resType: 'CSGetUnlockedFittingSlotsRes',
  handler: handleGetUnlockedFittingSlots
};
