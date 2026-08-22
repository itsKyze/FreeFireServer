"use strict";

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

const { EProtocol, EMatchmaking } = require("../protocol");
const config = require("../../../config/default");
const CDN = (config.domains && config.domains.cdn) || "https://cdn.11-eleven.xyz";

// Currently open game modes matching client configs in protocol/gamemode_and_map_config.txt
// NOTE: All playable modes use map_id=1 (Bermuda) since it's the only map with
// confirmed spawn coordinates. Visual banners are set via visual_map independently.
const OPEN_MODES = [
  // BR Ranked - Bermuda (1001) — primary / featured mode (default)
  {
    map_id: 1,
    name: "BR Ranked",
    game_mode: 1,
    match_mode: 2, // MatchMode.RANKING
    sort_id: 1,
    start_time: "00:00",
    end_time: "23:59",
    is_new: true,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "BR Ranked",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    player_count_limit: "1;2;4",
    visual_map: `${CDN}/assets/maps/br_ranked.png`,
  },
  // BR Classic - Bermuda (1002)
  {
    map_id: 1,
    name: "Classic Bermuda",
    game_mode: 2,
    match_mode: 1, // MatchMode.CASUAL
    sort_id: 2,
    start_time: "00:00",
    end_time: "23:59",
    is_new: false,
    is_live_open: true,
    config_start_time: "2020-01-01 00:00:00",
    config_end_time: "2030-12-31 23:59:59",
    weekday: "1;2;3;4;5;6;7",
    tips: "Classic",
    language: "en",
    limited_count: 0,
    tag: 1,
    difficulty: "1",
    player_count_limit: "1;2;4",
    visual_map: `${CDN}/assets/maps/br_ranked.png`,
  },
  // CS Ranked - Bermuda (1015)
  {
    map_id: 1,
    name: "CS Ranked",
    game_mode: 15,
    match_mode: 6, // MatchMode.CSRANKING
    sort_id: 3,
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
    player_count_limit: "1;2;4",
    visual_map: `${CDN}/assets/maps/cs_ranked.png`,
  },
  // CS Classic - Bermuda (1007)
  {
    map_id: 1,
    name: "Clash Squad",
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
    tips: "Clash Squad",
    language: "en",
    limited_count: 0,
    tag: 2,
    difficulty: "1",
    player_count_limit: "1;2;4",
    visual_map: `${CDN}/assets/maps/cs_ranked.png`,
  },
  // Lone Wolf 1v1 - Bermuda (1049)
  {
    map_id: 1,
    name: "Lone Wolf",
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
    tag: 3,
    difficulty: "1",
    player_count_limit: "1;2",
    visual_map: `${CDN}/assets/maps/lone_wolf.png`,
  },
  // Training Grounds (AlphaIsland) — match_mode: 5 (MatchMode.TRAINING)
  {
    map_id: 7,
    name: "Training Grounds",
    game_mode: 23,
    match_mode: 5,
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
    tag: 4,
    difficulty: "1",
    player_count_limit: "1",
    visual_map: `${CDN}/assets/maps/lone_wolf.png`,
  },
];

// Mode level limits list — defines the level required to unlock each mode & bottom bar button
const ALL_MODE_LEVEL_LIMITS = [
  { map_id: 1, game_mode: 1, level: 1 }, // BR Ranked
  { map_id: 1, game_mode: 2, level: 1 }, // BR Classic
  { map_id: 1, game_mode: 7, level: 1 }, // CS Classic
  { map_id: 1, game_mode: 15, level: 1 }, // CS Ranked
  { map_id: 1, game_mode: 49, level: 1 }, // Lone Wolf
  { map_id: 7, game_mode: 23, level: 1 }, // Training Grounds (AlphaIsland)
];

const RANKING_LEVEL_LIMITS = [
  {
    match_mode: 2,
    game_mode: 1,
    guest_level: 1,
    normal_level: 1,
    guest_register_need_time: 0,
    normal_register_need_time: 0,
  },
  {
    match_mode: 6,
    game_mode: 15,
    guest_level: 1,
    normal_level: 1,
    guest_register_need_time: 0,
    normal_register_need_time: 0,
  },
];

// Game mode names translation list
const GAME_MODE_NAMES = [
  { mode_id: 1, language: "en", translation: "BR Ranked" },
  { mode_id: 2, language: "en", translation: "Classic" },
  { mode_id: 7, language: "en", translation: "Clash Squad" },
  { mode_id: 15, language: "en", translation: "CS Ranked" },
  { mode_id: 49, language: "en", translation: "Lone Wolf" },
  { mode_id: 23, language: "en", translation: "Training Grounds" },
];

function handler(reqObj, ctx) {
  ctx.logger.info(
    `[tcp] GameOpeningInfo region="${reqObj.region || ""}" lang="${reqObj.language || ""}" ` +
      `-> ${OPEN_MODES.length} open mode(s)`,
  );

  return {
    opening_info_list: { gameOpeningInfos: OPEN_MODES },
    timezone_offset_secs: -new Date().getTimezoneOffset() * 60,
    game_mode_name_list: { game_mode_names: GAME_MODE_NAMES },
    mode_level_limit_list: { mode_level_limits: ALL_MODE_LEVEL_LIMITS },
    ranking_level_limit_list: { ranking_level_limits: RANKING_LEVEL_LIMITS },
  };
}

module.exports = {
  protocol: EProtocol.MATCHMAKING, // 3
  subcmd: EMatchmaking.GAMEOPENINGINFO, // 7
  reqType: "GameOpeningInfoReq",
  resType: "GameOpeningInfoRes",
  handler,
};
