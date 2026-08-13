'use strict';

/**
 * MATCHMAKING / GAMEOPENINGINFO  (GameOpeningInfoReq -> GameOpeningInfoRes)
 *
 * The client asks which game modes are currently open (right after connecting,
 * and when opening the mode-select screen). We advertise a single mode:
 *   map_id 1 (Paradise) + game_mode 15 (CS / ContraSquad)  -> config row 1015.
 * (see protocol/gamemode_and_map_config.txt)
 *
 * game_mode_name_list / mode_level_limit_list / ranking_level_limit_list are
 * optional and omitted; the client does not require them.
 */

const { EProtocol, EMatchmaking } = require('../protocol');

// Currently open game modes matching client configs in protocol/gamemode_and_map_config.txt
const OPEN_MODES = [
  // Clash Squad (CS) - Bermuda (1015) & Sonoran (4015) & Azores (3015)
  { 
    map_id: 1, 
    game_mode: 15,
    match_mode: 1, 
    sort_id: 1, 
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Clash Squad",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: "https://sofaygotech.github.io/resources/contra_squad.png"
  },
  { 
    map_id: 4, 
    game_mode: 15,
    match_mode: 1, 
    sort_id: 2, 
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Clash Squad",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: ""
  },
  // Battle Royale (BR) - Bermuda (1001), Azores (3001), Sonoran (4001)
  { 
    map_id: 1, 
    game_mode: 1,
    match_mode: 1, 
    sort_id: 3, 
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Battle Royale",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: ""
  },
  { 
    map_id: 3, 
    game_mode: 1,
    match_mode: 1, 
    sort_id: 4, 
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Battle Royale",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: ""
  },
  { 
    map_id: 4, 
    game_mode: 1,
    match_mode: 1, 
    sort_id: 5, 
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Battle Royale",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: ""
  },
  // Training Grounds (التدريب) - Alpha Island map 7 + mode 23 (row 7023)
  { 
    map_id: 7, 
    game_mode: 23,
    match_mode: 1, 
    sort_id: 6, 
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Training Grounds",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: ""
  },
  // Lone Wolf (ذئب وحيد) - LabMap map 19 + mode 49 (row 19049)
  { 
    map_id: 19, 
    game_mode: 49,
    match_mode: 1, 
    sort_id: 7, 
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Lone Wolf",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: ""
  },
  // Craftland / UGC (أرض الحرف) - Workshop map 10 + mode 46 & mode 45 (rows 10046, 10045)
  { 
    map_id: 10, 
    game_mode: 46,
    match_mode: 8, 
    sort_id: 8, 
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Craftland",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: ""
  },
  { 
    map_id: 10, 
    game_mode: 45,
    match_mode: 8, 
    sort_id: 9, 
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Craftland Party",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: ""
  }
];

function handler(reqObj, ctx) {
  ctx.logger.info(
    `[tcp] GameOpeningInfo region="${reqObj.region || ''}" lang="${reqObj.language || ''}" ` +
    `-> ${OPEN_MODES.length} open mode(s)`
  );
  return {
    opening_info_list: { gameOpeningInfos: OPEN_MODES },
    // server timezone offset (east of UTC) in seconds; only relevant to timed
    // events, of which we advertise none.
    timezone_offset_secs: -new Date().getTimezoneOffset() * 60
  };
}

module.exports = {
  protocol: EProtocol.MATCHMAKING,        // 3
  subcmd: EMatchmaking.GAMEOPENINGINFO,   // 7
  reqType: 'GameOpeningInfoReq',
  resType: 'GameOpeningInfoRes',
  handler
};
