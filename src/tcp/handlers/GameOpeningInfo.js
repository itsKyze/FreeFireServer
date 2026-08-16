'use strict';

/**
 * MATCHMAKING / GAMEOPENINGINFO  (GameOpeningInfoReq -> GameOpeningInfoRes)
 *
 * The client asks which game modes are currently open (right after connecting,
 * and when opening the mode-select screen).
 *
 * Standard 3-card layout for the mode-select screen:
 *   - sort_id: 1 -> Left large featured card: Battle Royale Ranked (باتل رويال-مصنف)
 *   - sort_id: 2 -> Top-Right card: Lone Wolf (LONE WOLF)
 *   - sort_id: 3 -> Bottom-Right card: Clash Squad Ranked (كلاش سكواد-مصنف)
 *
 * Bottom-bar buttons (التدريب / Training, أرض الحرف / Craftland, مخصص / Custom)
 * are unlocked and activated via mode_level_limit_list & ranking_level_limit_list.
 */

const { EProtocol, EMatchmaking } = require('../protocol');

const OPEN_MODES = [
  // 1. BR Ranked - Bermuda (1001) — LEFT large featured card (HOT)
  {
    map_id: 1,
    game_mode: 1,
    match_mode: 2, // MatchMode.RANKING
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
    tag: 2, // HOT
    difficulty: "1",
    visual_map: "https://euxiss.github.io/resources/br_ranked.png"
  },
  // 2. Lone Wolf 1v1 - PVP_LabMap (19049) — TOP-RIGHT card
  {
    map_id: 19,
    game_mode: 49,
    match_mode: 1,
    sort_id: 2,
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
  // 3. CS Ranked - Bermuda (1015) — BOTTOM-RIGHT card
  {
    map_id: 1,
    game_mode: 15,
    match_mode: 6, // MatchMode.CSRANKING
    sort_id: 3,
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
    tag: 1,
    difficulty: "1",
    visual_map: "https://euxiss.github.io/resources/cs_ranked.png"
  }
];

// Mode level limits list — defines the level required to unlock each mode & bottom bar button
const ALL_MODE_LEVEL_LIMITS = [
  { map_id: 1, game_mode: 1, level: 1 },    // BR Ranked
  { map_id: 1, game_mode: 2, level: 1 },    // BR Classic
  { map_id: 1, game_mode: 7, level: 1 },    // CS Classic
  { map_id: 1, game_mode: 15, level: 1 },   // CS Ranked
  { map_id: 19, game_mode: 49, level: 1 },  // Lone Wolf (PVP_LabMap)
  { map_id: 7, game_mode: 23, level: 1 },   // Training Grounds (AlphaIsland)
  { map_id: 1, game_mode: 23, level: 1 },   // Training Grounds (Paradise fallback)
  { map_id: 0, game_mode: 23, level: 1 },   // Training Grounds (Global fallback)
  { map_id: 10, game_mode: 45, level: 1 },  // Craftland / Workshop
  { map_id: 10, game_mode: 46, level: 1 },  // Craftland / Workshop
  { map_id: 10, game_mode: 54, level: 1 }   // Craftland / Workshop
];

// Ranking level limits list — ensures no level requirement blocks Training or Ranked modes
const RANKING_LEVEL_LIMITS = [
  { match_mode: 1, game_mode: 1, guest_level: 1, normal_level: 1, guest_register_need_time: 0, normal_register_need_time: 0 },
  { match_mode: 2, game_mode: 1, guest_level: 1, normal_level: 1, guest_register_need_time: 0, normal_register_need_time: 0 },
  { match_mode: 5, game_mode: 23, guest_level: 1, normal_level: 1, guest_register_need_time: 0, normal_register_need_time: 0 }, // Training
  { match_mode: 6, game_mode: 15, guest_level: 1, normal_level: 1, guest_register_need_time: 0, normal_register_need_time: 0 }, // CS Ranked
  { match_mode: 1, game_mode: 49, guest_level: 1, normal_level: 1, guest_register_need_time: 0, normal_register_need_time: 0 }  // Lone Wolf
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
    mode_level_limit_list: { mode_level_limits: ALL_MODE_LEVEL_LIMITS },
    ranking_level_limit_list: { ranking_level_limits: RANKING_LEVEL_LIMITS }
  };
}

module.exports = {
  protocol: EProtocol.MATCHMAKING,        // 3
  subcmd: EMatchmaking.GAMEOPENINGINFO,   // 7
  reqType: 'GameOpeningInfoReq',
  resType: 'GameOpeningInfoRes',
  handler
};
