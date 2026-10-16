'use strict';
const H = require('./_hurricaneB');

async function handler(reqObj, ctx) {
  H.requireHurricaneAccount(ctx);
  const ids = Array.isArray(reqObj?.account_ids)
    ? reqObj.account_ids.map(Number).filter((x) => Number.isSafeInteger(x) && x > 0).slice(0, 100)
    : [];
  if (!ids.length) return { friends: [] };

  const accounts = await H.accountsByIds(ids);
  return {
    friends: accounts.map((a) => ({
      account_id: Number(a.uid),
      team_id: H.teamIdOf(a)
    }))
  };
}

module.exports = { endpoint: 'GetFriendsHurricaneBTeamInfo', reqType: 'CSGetFriendsHurricaneBTeamInfoReq', resType: 'CSGetFriendsHurricaneBTeamInfoRes', handler };
