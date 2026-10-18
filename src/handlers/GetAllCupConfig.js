'use strict';

const { nowSecs } = require('./_shared');

function handler(reqObj, ctx) {
  const now = nowSecs();
  const language = process.env.SERVER_REGION || 'ME';
  const start = now;
  const end = now + 30 * 24 * 60 * 60;

  // CS / RU default cup. Values are deliberately conservative and fully
  // protobuf-compatible; deployments can override the complete object through
  // account.cup_config without changing the handler.
  const custom = ctx && ctx.account && ctx.account.cup_config;
  if (custom && typeof custom === 'object' && Array.isArray(custom.settings)) {
    return {
      settings: custom.settings,
      team_setting: custom.team_setting || { limit_num: 4, clean_time: 0, player_apply_num: 10, team_invite_num: 10, team_join_cd: 0, team_exit_cd: 0 },
      rule: custom.rule || { limited_level: 1, limited_rank: 1, upper_limited_level: 100, upper_limited_rank: 0, player_count_limit: 4 }
    };
  }

  return {
    settings: [{
      open_info: {
        cup_type: 1,
        cup_id: 1,
        entrance_open_time: start,
        entrance_end_time: end,
        season_start_time: start,
        season_end_time: end,
        match_start_time: start,
        match_end_time: end
      },
      cup_setting: {
        cup_type: 1,
        cup_id: 1,
        game_mode: 15,
        cup_name: 'Tournament Cup',
        mode_name: 'Clash Squad',
        disable_weapon_skin: false,
        is_new: true,
        tier_inherit: false,
        ticket_item_id: []
      },
      tiers: [
        { cup_type: 1, tier: 1, tier_lower_bound: 0, is_pure_tier: false },
        { cup_type: 1, tier: 2, tier_lower_bound: 100, is_pure_tier: false },
        { cup_type: 1, tier: 3, tier_lower_bound: 300, is_pure_tier: false },
        { cup_type: 1, tier: 4, tier_lower_bound: 600, is_pure_tier: false }
      ],
      cdn_setting: { cup_type: 1, cup_id: 1, is_animation_open: false, language },
      name_overwrite: [{ cup_type: 1, cup_id: 1, name_type: 0, language, content: 'Tournament Cup' }],
      chests: [],
      is_in_blocklist: false
    }],
    team_setting: {
      limit_num: 4,
      clean_time: 0,
      player_apply_num: 10,
      team_invite_num: 10,
      team_join_cd: 0,
      team_exit_cd: 0
    },
    rule: {
      limited_level: 1,
      limited_rank: 1,
      upper_limited_level: 100,
      upper_limited_rank: 0,
      player_count_limit: 4
    }
  };
}

module.exports = {
  endpoint: 'GetAllCupConfig',
  reqType: 'CSGetAllCupConfigReq',
  resType: 'CSGetAllCupConfigRes',
  handler
};
