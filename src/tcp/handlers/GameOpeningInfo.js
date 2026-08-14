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
  // BR Ranked (BR-CLASIFICATORIA) - Bermuda (1001)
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
  // CS Ranked (DE-CLASIFICATORIA) - Bermuda (1015)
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
  // Classic BR (MODO CLÁSICO) - Bermuda (1002 = classic variant)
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
  // CS Classic / DUELO DE ESCUADRAS - Bermuda (1007 = cs classic variant)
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
  // Lone Wolf / GLADIADORES - Bermuda (1049)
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
  // Training Grounds (التدريب)
  {
    map_id: 7,
    game_mode: 23,
    match_mode: 1,
    name: "PVP_AlphaIsland_Training",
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
    visual_map: "https://sofaygotech.github.io/resources/dde.png"
  }
];

function handler(reqObj, ctx) {
  ctx.logger.info(
    `[tcp] GameOpeningInfo region="${reqObj.region || ''}" lang="${reqObj.language || ''}" ` +
    `-> ${OPEN_MODES.length} open mode(s)`
  );

  const levelLimits = OPEN_MODES.map((m) => ({
    map_id: m.map_id,
    game_mode: m.game_mode,
    level: 1
  }));

  return {
    opening_info_list: { gameOpeningInfos: OPEN_MODES },
    timezone_offset_secs: -new Date().getTimezoneOffset() * 60,
    mode_level_limit_list: { mode_level_limits: levelLimits }
  };
}

module.exports = {
  protocol: EProtocol.MATCHMAKING,        // 3
  subcmd: EMatchmaking.GAMEOPENINGINFO,   // 7
  reqType: 'GameOpeningInfoReq',
  resType: 'GameOpeningInfoRes',
  handler
};
