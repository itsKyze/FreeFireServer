/** GetPlatformFriendIDs (CSGetPlatformFriendListReq -> AccountIDSlice). */
'use strict';
const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return { account_ids: [] };
  const self = Number(account.uid);
  const ids = await getRepo().getFriendIds(self);
  return {
    account_ids: ids.map(Number).filter((id) => Number.isSafeInteger(id) && id > 0 && id !== self)
  };
}

module.exports = {
  endpoint: 'GetPlatformFriendIDs',
  reqType: 'CSGetPlatformFriendListReq',
  resType: 'AccountIDSlice',
  handler
};
