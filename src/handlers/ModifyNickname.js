/**
 * ModifyNickname  (CSModifyNicknameReq -> CSModifyNicknameRes)
 *
 * Implements the in-game Change Nickname feature.
 * Consumes a Rename Card (item ID 710000001) or 390 Diamonds if no card is used/owned.
 * Updates the account document and persists changes to PostgreSQL.
 */

'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handleModifyNickname(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const newName = (reqObj && reqObj.nickname ? String(reqObj.nickname) : '').trim();
  if (!newName || newName.length < 2 || newName.length > 24) {
    ctx.logger.warn(`[ModifyNickname] Invalid nickname length: "${newName}"`);
    return { nickname: account.nickname || 'Player' };
  }

  const useCard = reqObj ? !!reqObj.use_card : false;
  const RENAME_CARD_ID = 710000001;
  const RENAME_DIAMOND_COST = 390;

  // Check if player has rename card or deduct diamonds
  let cardDeducted = false;
  if (useCard && account.backpack && Array.isArray(account.backpack.items)) {
    const card = account.backpack.items.find((i) => i.id === RENAME_CARD_ID && i.cnt > 0);
    if (card) {
      card.cnt = Math.max(0, card.cnt - 1);
      cardDeducted = true;
    }
  }

  if (!cardDeducted) {
    account.gems = Math.max(0, (account.gems || 0) - RENAME_DIAMOND_COST);
  }

  account.nickname = newName;
  ctx.savePlayer();
  await getRepo().save(account);

  ctx.logger.info(`[ModifyNickname] uid=${account.uid} new_nickname="${newName}" cardUsed=${cardDeducted}`);
  return { nickname: newName };
}

module.exports = {
  endpoint: 'ModifyNickname',
  reqType: 'CSModifyNicknameReq',
  resType: 'CSModifyNicknameRes',
  handler: handleModifyNickname
};
