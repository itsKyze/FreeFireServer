'use strict';

const { requireAccount } = require('./_shared');

const TOKEN_ID = 1368; // T_32_L_E_HOODEDKILLER_SILVER
const DIAMOND_REWARD = 599;
const ITEM_REWARDS = [906032009, 905032006];

function award(id, type, num) {
  return {
    award_type: type,
    award_id: id,
    award_num: num,
    award_max_num: num,
    award_expire_time: 0
  };
}

function handler(_reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  return {
    setting: {
      token_id: TOKEN_ID,
      s_points: 3,
      a_points: 2,
      b_points: 1,
      c_points: 0
    },
    missions: [
      {
        id: 1,
        target_type: 1,
        pre_target: 0,
        related_activity_id: 21,
        basic_probability: 100,
        sword_bonus_probability: 100,
        lower_floating_probability: 0,
        upper_floating_probability: 0,
        sleeve_arrow_token: 1,
        sword_token: 1,
        failure_probability: 0,
        mission_probability: 100
      }
    ],
    resources: [
      {
        id: 1,
        code_name: 'HOODEDKILLER_TARGET_1',
        public_info: 'Hoodedkiller target',
        hidden_info: ''
      }
    ],
    rewards: [
      {
        id: 1,
        awards: [
          award(0, 3, DIAMOND_REWARD),
          ...ITEM_REWARDS.map((id) => award(id, 1, 1))
        ]
      }
    ]
  };
}

module.exports = {
  endpoint: 'GetHoodedkillerBSetting',
  reqType: null,
  resType: 'CSGetHoodedkillerBSettingRes',
  handler
};
