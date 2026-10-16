'use strict';
const { accountLeaderboard, clanLeaderboard } = require('./_leaderboard');
module.exports = { endpoint:'MajorGetGlobalLeaderboard', reqType:'CSLeaderboardReq', resType:'AccountLeaderboardRes', handler:(req,ctx)=> Number(req&&req.main_type||0)>=1001 ? clanLeaderboard(req,ctx) : accountLeaderboard(req,ctx) };
