/**
 * GetFriendIDs  (CSGetFriendIDsReq -> AccountIDSlice)
 *
 * Ported from ported_9.js (handleGetFriendIDs).
 * reference: get_friend @ htpp.py:7012 — returns the account's friend list.
 * AccountIDSlice carries just the ids.
 */

'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handleGetFriendIDs(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return { account_ids: [] };
  const ids = await getRepo().getFriendIds(account.uid);
  return {
    account_ids: ids
      .map(Number)
      .filter((id) => Number.isSafeInteger(id) && id > 0 && id !== Number(account.uid))
  };
}

module.exports = {
  endpoint: 'GetFriendIDs',
  reqType: null,
  resType: null,
  handler: handleGetFriendIDs
};
