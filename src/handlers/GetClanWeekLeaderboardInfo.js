'use strict';
const { nowSecs } = require('./_shared');
module.exports={endpoint:'GetClanWeekLeaderboardInfo',reqType:'Empty',resType:'CSGetClanWeekLeaderboardInfoRes',handler(){const now=nowSecs(); return {main_key:0,next_refresh_time:now+(7*86400-((now%86400)))}}};
