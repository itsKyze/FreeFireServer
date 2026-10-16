/** EPPurchaseBadge (CSEPPurchaseBadgeReq -> CSEPPurchaseBadgeRes) */
'use strict';

const { requireAccount } = require('./_shared');
const { ensureCurrentBadge, CURRENT_BADGE_ID, CURRENT_EP_EVENT_ID, addCurrentBadges } = require('../ep/badges');

function handleEPPurchaseBadge(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const requested = Number(reqObj && reqObj.count || 0);
  const count = Number.isSafeInteger(requested) && requested > 0 ? requested : 0;
  if (count > 0) {
    const total = addCurrentBadges(account, count);
    account.ep_badge_id = CURRENT_BADGE_ID;
    account.ep_event_id = CURRENT_EP_EVENT_ID;
    ctx.savePlayer();
    ctx.logger.info(`[EPPurchaseBadge] uid=${account.uid} count=${count} total=${total} badge=${CURRENT_BADGE_ID}`);
  } else {
    const s = ensureCurrentBadge(account);
    if (s.changed) ctx.savePlayer();
  }
  return {};
}

module.exports = {
  endpoint: 'EPPurchaseBadge',
  reqType: 'CSEPPurchaseBadgeReq',
  resType: 'CSEPPurchaseBadgeRes',
  handler: handleEPPurchaseBadge
};
