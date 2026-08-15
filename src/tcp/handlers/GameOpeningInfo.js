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
// NOTE: All playable modes use map_id=1 (Bermuda) since it's the only map with
// confirmed spawn coordinates. Visual banners are set via visual_map independently.
const OPEN_MODES = [
  // BR Ranked - Bermuda (1001)
  {
    map_id: 1,
    game_mode: 1,
    match_mode: 1,
    sort_id: 1,
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "BR Ranked",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: "https://sofaygotech.github.io/resources/br_ranked.png"
  },
  // CS Ranked - Bermuda (1015)
  {
    map_id: 1,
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
    tips: "CS Ranked",
    language: "en",
    limited_count: 0,
    tag: 2,
    difficulty: "1",
    visual_map: "https://sofaygotech.github.io/resources/cs_ranked.png"
  },
  // Classic BR - Bermuda (1002 = classic variant)
  {
    map_id: 1,
    game_mode: 2,
    match_mode: 1,
    sort_id: 3,
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Classic Mode",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: "https://sofaygotech.github.io/resources/bermuda.png"
  },
  // CS Classic - Bermuda (1007 = cs classic variant)
  {
    map_id: 1,
    game_mode: 7,
    match_mode: 1,
    sort_id: 4,
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Clash Squad Classic",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: "https://sofaygotech.github.io/resources/bermuda.png"
  },
  // Lone Wolf - Bermuda (1049)
  {
    map_id: 1,
    game_mode: 49,
    match_mode: 1,
    sort_id: 5,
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
    visual_map: "https://sofaygotech.github.io/resources/br_ranked.png"
  },
  // Training Grounds (AlphaIsland) — match_mode: 5 (MatchMode.TRAINING) tells the client UI that Training mode is open, lighting up the bottom-bar "التدريب" button!
  {
    map_id: 7,
    game_mode: 23,
    match_mode: 5,
    name: "PVP_AlphaIsland_Training",
    sort_id: 99,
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
    tag: 0,
    difficulty: "1"
  }
];

// Mode level limits list — defines the level required to unlock each mode & bottom bar button
const ALL_MODE_LEVEL_LIMITS = [
  { map_id: 1, game_mode: 1, level: 1 },   // BR Ranked
  { map_id: 1, game_mode: 2, level: 1 },   // BR Classic
  { map_id: 1, game_mode: 7, level: 1 },   // CS Classic
  { map_id: 1, game_mode: 15, level: 1 },  // CS Ranked
  { map_id: 1, game_mode: 49, level: 1 },  // Lone Wolf
  { map_id: 7, game_mode: 23, level: 1 }   // Training Grounds (AlphaIsland)
];

// Game mode names translation list
const GAME_MODE_NAMES = [
  { mode_id: 1, language: 'en', translation: 'BR Ranked' },
  { mode_id: 2, language: 'en', translation: 'Classic' },
  { mode_id: 7, language: 'en', translation: 'Clash Squad' },
  { mode_id: 15, language: 'en', translation: 'CS Ranked' },
  { mode_id: 49, language: 'en', translation: 'Lone Wolf' },
  { mode_id: 23, language: 'en', translation: 'Training Grounds' }
];

function handler(reqObj, ctx) {
  ctx.logger.info(
    `[tcp] GameOpeningInfo region="${reqObj.region || ''}" lang="${reqObj.language || ''}" ` +
    `-> ${OPEN_MODES.length} open mode(s)`
  );

  return {
    opening_info_list: { gameOpeningInfos: OPEN_MODES },
    timezone_offset_secs: -new Date().getTimezoneOffset() * 60,
    game_mode_name_list: { game_mode_names: GAME_MODE_NAMES },
    mode_level_limit_list: { mode_level_limits: ALL_MODE_LEVEL_LIMITS }
  };
}

module.exports = {
  protocol: EProtocol.MATCHMAKING,        // 3
  subcmd: EMatchmaking.GAMEOPENINGINFO,   // 7
  reqType: 'GameOpeningInfoReq',
  resType: 'GameOpeningInfoRes',
  handler
};
