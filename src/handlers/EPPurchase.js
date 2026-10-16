/**
 * EPPurchase  (idx 28, py 3457)  -> CSEPPurchaseRes (empty message)
 *   reference: marks the user's elite pass as owned, returns empty. Ported from
 *   ported_8.js.
 *   
 *   UPDATED: Checks gems balance and deducts 800 gems on success.
 */

'use strict';

const { requireAccount } = require('./_shared');
const { ensureCurrentBadge, addCurrentBadges, CURRENT_BADGE_ID, CURRENT_EP_EVENT_ID } = require('../ep/badges');

// Стоимость покупки Elite Pass
const EP_COST = 800;
const EP_START_BONUS_MEDALS = 50;

function handleEPPurchase(reqObj, ctx) {
  const account = requireAccount(ctx);
  
  // 1. Проверка: есть ли аккаунт
  if (!account) {
    ctx.logger.warn('[ported] EPPurchase failed: no account found');
    return {};
  }

  // Keep the operation idempotent: repeated client requests must not charge
  // or grant the starting medal bonus more than once.
  if (account.elite_pass) {
    const badgeState = ensureCurrentBadge(account);
    if (badgeState.changed) ctx.savePlayer();
    return {};
  }

  // 2. Проверка баланса (защита от отрицательного баланса)
  const currentGems = Number(account.gems || 0);
  
  if (currentGems < EP_COST) {
    ctx.logger.warn(`[ported] EPPurchase failed: insufficient gems. uid=${account.uid}, needed=${EP_COST}, have=${currentGems}`);
    // В реальных играх здесь обычно возвращают ошибку в protobuf, но по твоему шаблону возвращаем пустой объект или можно добавить флаг ошибки
    return { error: 'INSUFFICIENT_GEMS' }; 
  }

  // 3. Списываем валюту
  account.gems -= EP_COST;
  
  // Обновляем кошелек, если он дублируется в структуре (опционально, зависит от того, как клиент синхронизирует данные)
  if (account.wallet) {
    account.wallet.gems = account.gems;
  }

  // 4. Активируем Elite Pass and grant its initial 50 medals immediately.
  account.elite_pass = true;
  const badgeState = ensureCurrentBadge(account);
  const medalTotal = addCurrentBadges(account, EP_START_BONUS_MEDALS);
  account.ep_badge_id = CURRENT_BADGE_ID;
  account.ep_event_id = CURRENT_EP_EVENT_ID;
  account.purchase_ep_count = Math.max(0, Number(account.purchase_ep_count || 0)) + 1;

  if (!Number(account.ep_start_time)) account.ep_start_time = Math.floor(Date.now() / 1000);
  if (!Number(account.ep_end_time)) account.ep_end_time = Math.floor(Date.now() / 1000) + 30 * 86400;

  // 5. Persist pass ownership, wallet and medal count together.
  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.gems = Number(account.gems || 0);
  account.wallet.coins = Number(account.coins || account.wallet.coins || 0);
  ctx.savePlayer();

  ctx.logger.info(`[ported] EPPurchase uid=${account.uid} success. gems: ${currentGems} -> ${account.gems}, elite_pass=true, bonus_medals=${EP_START_BONUS_MEDALS}, medal_total=${medalTotal}`);
  
  return {};
}

module.exports = {
  endpoint: 'EPPurchase',
  reqType: null,
  resType: 'CSEPPurchaseRes',
  handler: handleEPPurchase
};

