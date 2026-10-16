/**
 * GetPlatformFriends (CSGetPlatformFriendListReq -> AccountFriendRes)
 *
 * The private server has no external platform graph. The client still opens
 * this endpoint on the Friends screen, so expose the canonical in-game friend
 * list instead of the generic empty stub. The requester is always excluded.
 */
'use strict';

const { requireAccount, accountToPresence, nowSecs } = require('./_shared');
const { getRepo } = require('../db/repo');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const self = Number(account.uid);
  const ids = (await getRepo().getFriendIds(self))
    .map(Number)
    .filter((id) => Number.isSafeInteger(id) && id > 0 && id !== self);
  const accts = await getRepo().getByIds(ids);
  const friends = accts
    .filter((a) => Number(a.uid) !== self)
    .map((a) => accountToPresence(a, nowSecs()));
  return { friends, star_friends: [], friends_alias_info: [] };
}

module.exports = {
  endpoint: 'GetPlatformFriends',
  reqType: 'CSGetPlatformFriendListReq',
  resType: 'AccountFriendRes',
  handler
};
