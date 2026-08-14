/**
 * UnlockSkillSlot (CSUnlockSkillSlotReq -> CSUnlockSkillSlotRes)
 *
 * Unlocks a character's skill slot using Gold (currency_type=1) or Diamonds (currency_type=2).
 * Deducts the currency, unlocks the slot on the specified avatar profile, bumps unlocked_level,
 * saves to DB, and returns change_data + updated profiles so the game client updates in real-time.
 */

'use strict';

const { requireAccount, syncSelectedItemsFromProfile } = require('./_shared');
const { getRepo } = require('../db/repo');

// Free Fire official skill slot costs
const SLOT_COSTS = {
  1: { coins: 2000, gems: 100, level: 2 },
  2: { coins: 5000, gems: 250, level: 4 },
  3: { coins: 10000, gems: 500, level: 6 }
};

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const avatarId = Number((reqObj && reqObj.avatar_id) || 0);
  const slotId = Number((reqObj && reqObj.slot_id) || 1);
  const currencyType = Number((reqObj && reqObj.currency_type) || 1); // 1 = Gold/Coins, 2 = Gems/Diamonds

  if (!account.profile) account.profile = { profiles: [] };
  const profiles = account.profile.profiles || [];
  let prof = avatarId ? profiles.find((p) => p && Number(p.avatar_id) === avatarId) : (profiles.find((p) => p && p.is_selected) || profiles[0]);

  if (!prof && avatarId) {
    prof = {
      avatar_id: avatarId,
      unlocked_level: 1,
      skin_color: 5,
      clothes: [],
      equiped_skills: [{ slot_id: 0, skill_id: 0 }],
      is_selected: false
    };
    profiles.push(prof);
  }

  const costConfig = SLOT_COSTS[slotId] || { coins: 2000, gems: 100, level: 2 };
  let coinsDelta = 0;
  let gemsDelta = 0;

  if (account.wallet) {
    if (currencyType === 2) {
      // Pay with gems/diamonds
      const cost = costConfig.gems;
      if ((account.wallet.gems || 0) >= cost) {
        account.wallet.gems -= cost;
        account.gems = account.wallet.gems;
        gemsDelta = -cost;
      }
    } else {
      // Pay with gold/coins
      const cost = costConfig.coins;
      if ((account.wallet.coins || 0) >= cost) {
        account.wallet.coins -= cost;
        account.coins = account.wallet.coins;
        coinsDelta = -cost;
      }
    }
  }

  if (prof) {
    if (!Array.isArray(prof.equiped_skills)) prof.equiped_skills = [];
    const hasSlot = prof.equiped_skills.some((s) => s && Number(s.slot_id) === slotId);
    if (!hasSlot) {
      prof.equiped_skills.push({ slot_id: slotId, skill_id: 0 });
    }
    if ((prof.unlocked_level || 1) < costConfig.level) {
      prof.unlocked_level = costConfig.level;
    }

    if (prof.is_selected || (account.selected_items && Number(account.selected_items.avatar_id) === Number(avatarId))) {
      syncSelectedItemsFromProfile(account, prof);
    }

    ctx.savePlayer();
    await getRepo().save(account);
    ctx.logger.info(`[UnlockSkillSlot] uid=${account.uid} avatar=${prof.avatar_id} slot=${slotId} level=${prof.unlocked_level} coinsDelta=${coinsDelta} gemsDelta=${gemsDelta}`);
  }

  return {
    change_data: {
      coins_delta: coinsDelta,
      gems_delta: gemsDelta
    },
    profiles
  };
}

module.exports = {
  endpoint: 'UnlockSkillSlot',
  reqType: 'CSUnlockSkillSlotReq',
  resType: 'CSUnlockSkillSlotRes',
  handler
};
