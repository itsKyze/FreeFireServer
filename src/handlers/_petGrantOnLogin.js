'use strict';

/*
 * Kept only for compatibility with older imports.
 * Pet ownership is no longer granted on login.
 * The canonical PetSystem reads ownership from persisted account.pets or
 * persisted account.backpack.items.
 */
function grantPets(account) {
  if (!account || typeof account !== 'object') {
    return { changed: false, pets: [] };
  }
  const pets = Array.isArray(account.pets) ? account.pets : [];
  const selected = account.pet && typeof account.pet === 'object'
    ? account.pet
    : (pets.find(p => p && p.is_selected) || pets[0] || null);
  return { changed: false, pets, selected };
}

function readPetIds() {
  return [];
}

module.exports = { readPetIds, grantPets };
