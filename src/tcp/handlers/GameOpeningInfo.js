'use strict';

/**
 * MATCHMAKING / GAMEOPENINGINFO  (GameOpeningInfoReq -> GameOpeningInfoRes)
 *
 * Configures open game modes for Free Fire 1.70:
 *   - Contra Squad Ranqueado: map_id 1, game_mode 15, match_mode 6
 *   - Contra Squad Bermuda (Casual): map_id 1, game_mode 15, match_mode 1
 *   - Gladiadores FF (Lone Wolf): map_id 11, game_mode 43, match_mode 1
 *   - Ilha de Treinamento: map_id 7, game_mode 23, match_mode 1
 */

const { EProtocol, EMatchmaking } = require('../protocol');

const OPEN_MODES = [
  // 1. BATTLE ROYALE RANKED
  {
    map_id: 1,
    name: 'BATTLE ROYALE RANKED',
    start_time: '00:00',
    end_time: '23:59',
    tips: 'RANKED BR',
    game_mode: 1,
    match_mode: 2,
    is_new: false,
    config_start_time: '2020-01-01 00:00:00',
    config_end_time: '2030-12-31 23:59:59',
    player_count_limit: "1;2;4",
    level_visual_style: 0,
    difficulty: '1',
    weekday: '1;2;3;4;5;6;7',
    // tag 1 put a second ranked mode into the client's top ranked strip, where it
    // rendered as a blank "BERMUDA" card. As a normal card (tag 0) right after
    // CS-Ranked it shows with its image like the other modes.
    sort_id: 2,
    visual_map: 'https://images.hdqwalls.com/download/garena-free-fire-2020-4k-rx-2048x2048.jpg',
    tag: 0,
    version: '',
    is_random: false,
    match_mode_image: '',
    is_force_random: false,
    tips_parameter: '',
    is_live_open: true,
    live_effects_id: 0,
    max_only: false
  },
  // 2. CLASH SQUAD RANKED
  {
    map_id: 1,
    name: 'CLASH SQUAD RANKED',
    start_time: '00:00',
    end_time: '23:59',
    tips: 'VICTORY AWAITS!',
    game_mode: 15,
    match_mode: 6,
    is_new: true,
    config_start_time: '2020-01-01 00:00:00',
    config_end_time: '2030-12-31 23:59:59',
    player_count_limit: "1;2;4",
    level_visual_style: 0,
    difficulty: '1',
    weekday: '1;2;3;4;5;6;7',
    // sort_id 1: the big ranked hero card at the top of the lobby.
    sort_id: 1,
    visual_map: 'https://images.hdqwalls.com/download/free-fire-max-fire-kickoff-4k-ko-2048x2048.jpg',
    tag: 1,
    version: '',
    is_random: false,
    match_mode_image: '',
    is_force_random: false,
    tips_parameter: '',
    is_live_open: true,
    live_effects_id: 0,
    max_only: false
  },
  {
    map_id: 1,
    name: 'CLASH SQUAD - BERMUDA',
    start_time: '00:00',
    end_time: '23:59',
    tips: 'CASUAL CS',
    game_mode: 15,
    match_mode: 1,
    is_new: true,
    config_start_time: '2020-01-01 00:00:00',
    config_end_time: '2030-12-31 23:59:59',
    player_count_limit: "1;2;4",
    level_visual_style: 0,
    difficulty: '1',
    weekday: '1;2;3;4;5;6;7',
    sort_id: 3,
    visual_map: 'https://images.hdqwalls.com/download/garena-free-fire-character-4k-kq-2048x2048.jpg',
    tag: 0,
    version: '',
    is_random: false,
    match_mode_image: '',
    is_force_random: false,
    tips_parameter: '',
    is_live_open: true,
    live_effects_id: 0,
    max_only: false
  },
  {
    map_id: 1,
    name: 'BATTLE ROYALE',
    start_time: '00:00',
    end_time: '23:59',
    tips: 'CLASSIC BR',
    game_mode: 1,
    match_mode: 1,
    is_new: false,
    config_start_time: '2020-01-01 00:00:00',
    config_end_time: '2030-12-31 23:59:59',
    player_count_limit: "1;2;4",
    level_visual_style: 0,
    difficulty: '1',
    weekday: '1;2;3;4;5;6;7',
    sort_id: 4,
    visual_map: 'https://images.hdqwalls.com/download/garena-free-fire-2020-4k-rx-2048x2048.jpg',
    tag: 0,
    version: '',
    is_random: false,
    match_mode_image: '',
    is_force_random: false,
    tips_parameter: '',
    is_live_open: true,
    live_effects_id: 0,
    max_only: false
  },
  {
    map_id: 11,
    name: 'LONE WOLF',
    start_time: '00:00',
    end_time: '23:59',
    tips: 'BATTLE AWAITS',
    game_mode: 43,
    match_mode: 1,
    is_new: false,
    config_start_time: '2020-01-01 00:00:00',
    config_end_time: '2030-12-31 23:59:59',
    player_count_limit: "1;2;4",
    level_visual_style: 0,
    difficulty: '1',
    weekday: '1;2;3;4;5;6;7',
    sort_id: 5,
    visual_map: 'https://images.hdqwalls.com/download/2022-garena-free-fire-4k-mm-2560x1024.jpg',
    tag: 0,
    version: '',
    is_random: false,
    match_mode_image: 'https://images.hdqwalls.com/download/garena-free-fire-the-shooter-4k-6x-1920x1080.jpg',
    is_force_random: false,
    tips_parameter: '',
    is_live_open: true,
    live_effects_id: 0,
    max_only: false
  },
  {
    map_id: 10,
    name: 'TEAM DEATHMATCH',
    start_time: '00:00',
    end_time: '23:59',
    tips: 'BETA',
    game_mode: 24,
    match_mode: 1,
    is_new: false,
    config_start_time: '2020-01-01 00:00:00',
    config_end_time: '2030-12-31 23:59:59',
    player_count_limit: "1;2;4",
    level_visual_style: 1,
    difficulty: '2',
    weekday: '1;2;3;4;5;6;7',
    sort_id: 6,
    visual_map: 'https://images.hdqwalls.com/download/luqueta-garena-free-fire-game-ik-1366x768.jpg',
    tag: 2,
    version: '',
    is_random: true,
    match_mode_image: '',
    is_force_random: false,
    tips_parameter: 'UGC MAP',
    is_live_open: true,
    live_effects_id: 0,
    max_only: false
  },

  {
    map_id: 7,
    name: 'TRAINING GROUNDS',
    start_time: '00:00',
    end_time: '23:59',
    tips: 'Free training mode.',
    game_mode: 23,
    match_mode: 5,
    is_new: false,
    config_start_time: '2020-01-01 00:00:00',
    config_end_time: '2030-12-31 23:59:59',
    player_count_limit: "1;2;4",
    level_visual_style: 0,
    difficulty: '1',
    weekday: '1;2;3;4;5;6;7',
    sort_id: 8,
    visual_map: '',
    tag: 0,
    version: '',
    is_random: false,
    match_mode_image: '',
    is_force_random: false,
    tips_parameter: '',
    is_live_open: true,
    live_effects_id: 0,
    max_only: false
  }
];

const MODE_NAMES = [
  { mode_id: 1, language: 'en', translation: 'BATTLE ROYALE' },
  { mode_id: 15, language: 'en', translation: 'CLASH SQUAD' },
  { mode_id: 23, language: 'en', translation: 'TRAINING GROUNDS' },
  { mode_id: 24, language: 'en', translation: 'TEAM DEATHMATCH' },
  { mode_id: 43, language: 'en', translation: 'LONE WOLF' }
];

const MODE_LEVEL_LIMITS = [
  { map_id: 1, game_mode: 1, level: 1 },
  { map_id: 3, game_mode: 1, level: 1 },
  { map_id: 4, game_mode: 1, level: 1 },
  { map_id: 5, game_mode: 1, level: 1 },
  { map_id: 1, game_mode: 15, level: 1 },
  { map_id: 3, game_mode: 15, level: 1 },
  { map_id: 4, game_mode: 15, level: 1 },
  { map_id: 5, game_mode: 15, level: 1 },
  { map_id: 7, game_mode: 23, level: 1 },
  { map_id: 1, game_mode: 24, level: 1 },
  { map_id: 5, game_mode: 24, level: 1 },
  { map_id: 11, game_mode: 43, level: 1 }
];

const RANKING_LEVEL_LIMITS = [
  {
    match_mode: 2,
    game_mode: 1,
    guest_level: 1,
    normal_level: 1,
    guest_register_need_time: 0,
    normal_register_need_time: 0
  },
  {
    match_mode: 6,
    game_mode: 15,
    guest_level: 1,
    normal_level: 1,
    guest_register_need_time: 0,
    normal_register_need_time: 0
  },
  {
    match_mode: 1,
    game_mode: 15,
    guest_level: 1,
    normal_level: 1,
    guest_register_need_time: 0,
    normal_register_need_time: 0
  },
  {
    match_mode: 1,
    game_mode: 43,
    guest_level: 1,
    normal_level: 1,
    guest_register_need_time: 0,
    normal_register_need_time: 0
  },
  {
    match_mode: 5,
    game_mode: 23,
    guest_level: 1,
    normal_level: 1,
    guest_register_need_time: 0,
    normal_register_need_time: 0
  },
  {
    match_mode: 1,
    game_mode: 24,
    guest_level: 1,
    normal_level: 1,
    guest_register_need_time: 0,
    normal_register_need_time: 0
  },
  {
    match_mode: 1,
    guest_level: 1,
    normal_level: 1,
    guest_register_need_time: 0,
    normal_register_need_time: 0
  }
];

function handler(reqObj, ctx) {
  const modes = [...OPEN_MODES].sort((a, b) => a.sort_id - b.sort_id);
  ctx.logger.info(
    `[tcp] GameOpeningInfo region="${reqObj.region || ''}" lang="${reqObj.language || ''}" ` +
    `-> ${modes.length} open mode(s)`
  );
  return {
    opening_info_list: { gameOpeningInfos: modes },
    timezone_offset_secs: -new Date().getTimezoneOffset() * 60,
    game_mode_name_list: { game_mode_names: MODE_NAMES },
    mode_level_limit_list: { mode_level_limits: MODE_LEVEL_LIMITS },
    ranking_level_limit_list: { ranking_level_limits: RANKING_LEVEL_LIMITS }
  };
}

module.exports = {
  protocol: EProtocol.MATCHMAKING,
  subcmd: EMatchmaking.GAMEOPENINGINFO,
  reqType: 'GameOpeningInfoReq',
  resType: 'GameOpeningInfoRes',
  handler
};
