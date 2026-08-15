/**
 * UnlockFittingSlot (CSUnlockFittingSlotReq -> CSGetUnlockedFittingSlotsRes)
 *
 * Unlocks a new outfit preset slot in the Fitting Room.
 * We grant all slots for free — no currency deducted.
 */

'use strict';

const { requireAccount } = require('./_shared');

const DEFAULT_UNLOCKED_SLOTS = [1, 2, 3, 4, 5];

function handleUnlockFittingSlot(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return { fitting_slot: [] };

  if (!account.fitting_slots) account.fitting_slots = {};
  ctx.savePlayer();

  ctx.logger.info(`UnlockFittingSlot uid=${account.uid} slot=${reqObj && reqObj.slot_id}`);

  const result = DEFAULT_UNLOCKED_SLOTS.map((slotId) => {
    const saved = account.fitting_slots[slotId];
    return {
      slot_id: slotId,
      item_ids: (saved && Array.isArray(saved.item_ids)) ? saved.item_ids : [],
      invalid_item_ids: []
    };
  });

  return { fitting_slot: result };
}

module.exports = {
  endpoint: 'UnlockFittingSlot',
  reqType: 'CSUnlockFittingSlotReq',
  resType: 'CSGetUnlockedFittingSlotsRes',
  handler: handleUnlockFittingSlot
};
