/**
 * GetWallet  (idx 108, py 4340)  -> CSGetWalletRes
 *
 * reference: empty stub, but our wallet response carries coins/gems. Build it
 * from the player's wallet/balances.
 */

'use strict';

const { requireAccount } = require('./_shared');

function handleGetWallet(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  // Headline balances are the canonical player state. The nested wallet is
  // kept as a compatibility mirror, so a stale legacy wallet can never make the
  // client display an old balance after a settlement/purchase.
  const coins = Number(account.coins != null ? account.coins : (account.wallet && account.wallet.coins) || 0) || 0;
  const gems = Number(account.gems != null ? account.gems : (account.wallet && account.wallet.gems) || 0) || 0;
  return {
    account_id: account.uid,
    wallet: {
      coins,
      gems,
      gop_gems: 0,
      total_topup: 0,
      last_topup_time: 0
    }
  };
}

module.exports = {
  endpoint: 'GetWallet',
  reqType: null,
  resType: null,
  handler: handleGetWallet
};
