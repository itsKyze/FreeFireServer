'use strict';

function subscriptionsFromAccount(account) {
  const list = account && account.subscriptions;
  if (!Array.isArray(list)) return [];
  return list.map((s) => ({
    account_id: Number(s.account_id || (account.uid || account.account_id) || 0),
    store_id: Number(s.store_id || 0),
    can_claim_reward: !!s.can_claim_reward
  })).filter((s) => s.store_id > 0);
}

function handler(reqObj, ctx) {
  const account = ctx && ctx.account;
  const subscriptions = subscriptionsFromAccount(account);
  if (ctx && ctx.logger) ctx.logger.info(`[GetAccountSubscription] uid=${account ? account.uid : 0} subscriptions=${subscriptions.length}`);
  return { subscriptions };
}

module.exports = {
  endpoints: [
    { endpoint: 'GetAccountSubscription', reqType: null, resType: 'CSGetAccountSubscriptionsRes', handler },
    { endpoint: 'GetAccountSubscriptions', reqType: null, resType: 'CSGetAccountSubscriptionsRes', handler }
  ]
};
