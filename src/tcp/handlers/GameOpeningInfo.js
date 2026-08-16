'use strict';

/**
 * MATCHMAKING / GAMEOPENINGINFO  (GameOpeningInfoReq -> GameOpeningInfoRes)
 *
 * The client asks which game modes are currently open (right after connecting,
 * and when opening the mode-select screen).
 */

const { EProtocol, EMatchmaking } = require('../protocol');

// Currently open game modes matching client configs in protocol/gamemode_and_map_config.txt
// 3 cards → client renders a horizontal row (left / center-biggest / right) like the
// real FreeFire mode-select screen.
const OPEN_MODES = [
  // CS Ranked - Bermuda (1015) — LEFT card
  {
    map_id: 1,
    game_mode: 15,
    match_mode: 6, // MatchMode.CSRANKING
    sort_id: 1,
    start_time: "00:00",
    end_time: "23:59",
    is_new: true,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "CS Ranked",
    language: "en",
    limited_count: 0,
    tag: 2,
    difficulty: "1",
    visual_map: "https://euxiss.github.io/resources/cs_ranked.png"
  },
  // BR Ranked - Bermuda (1001) — CENTER card (biggest / featured)
  {
    map_id: 1,
    game_mode: 1,
    match_mode: 2, // MatchMode.RANKING
    sort_id: 2,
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
    visual_map: "https://euxiss.github.io/resources/br_ranked.png"
  },
  // Lone Wolf 1v1 - PVP_LabMap (19049) — RIGHT card
  {
    map_id: 19,
    game_mode: 49,
    match_mode: 1,
    sort_id: 3,
    start_time: "00:00",
    end_time: "23:59",
    is_new: true,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Lone Wolf",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    visual_map: "https://euxiss.github.io/resources/lonewolf.png"
  },
  // Training Grounds - AlphaIsland (7023) — bottom bar button (sort_id=4)
  // Must be in OPEN_MODES with is_live_open=true so the button is active, not grayed out.
  {
    map_id: 7,
    game_mode: 23,
    match_mode: 1,
    sort_id: 4,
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
  { map_id: 19, game_mode: 49, level: 1 },  // Lone Wolf (PVP_LabMap)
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
