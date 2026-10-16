/**
 * [1.94.1] GetRankMasterLevel (None -> CSGetRankMasterLevelRes) 0x156
 * GetRankMasterLevel  (Empty -> CSGetRankMasterLevelRes)
 *
 * Returns Master / Grandmaster / Heroic levels for BR Ranked.
 */

'use strict';

function handleGetRankMasterLevel(reqObj, ctx) {
  return {
    levels: [
      { rank_master_level: 1, lower_bound: 3200, upper_bound: 4000, season_id: 1 },
      { rank_master_level: 2, lower_bound: 4001, upper_bound: 5000, season_id: 1 },
      { rank_master_level: 3, lower_bound: 5001, upper_bound: 6500, season_id: 1 },
      { rank_master_level: 4, lower_bound: 6501, upper_bound: 8000, season_id: 1 },
      { rank_master_level: 5, lower_bound: 8001, upper_bound: 10000, season_id: 1 },
      { rank_master_level: 6, lower_bound: 10001, upper_bound: 99999, season_id: 1 }
    ]
  };
}

module.exports = {
  endpoint: 'GetRankMasterLevel',
  reqType: null,
  resType: 'CSGetRankMasterLevelRes',
  handler: handleGetRankMasterLevel
};
