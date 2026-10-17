'use strict';

// Pet handler compatibility layer.  Keep account access in _shared and
// canonical pet state in PetSystem so every pet endpoint uses the same state.
const { requireAccount } = require('./_shared');
const system = require('./_petSystem');

module.exports = {
  requireAccount,
  num: system.num,
  arr: system.arr,
  safeArray: system.safeArray,
  normalizePets: system.normalizePets,
  isPetId: system.isPetId,
  isItemPetId: system.isItemPetId,
  ownedPetIds: system.ownedPetIds,
  getPet: system.getPet,
  petInfo: (account, id) => {
    const p = system.getPet(account, id);
    return p ? system.toPetInfo(p) : null;
  },
  petListResponse: system.listResponse,
  ensureSelectedPet: (account, id) => system.selectPet(account, id),
  hydratePetState: system.hydratePetState,
  selectedPetId: account => {
    const st = system.normalizePets(account);
    return st.selected ? Number(st.selected.id) : 0;
  },
  ensurePetFood: system.ensurePetFood,
  PET_FOOD_ID: system.PET_FOOD_ID,
  PET_FOOD_COUNT: system.PET_FOOD_COUNT
};
