'use strict';

const H = require('./_hurricaneB');

function handler(reqObj, ctx) {
  const account = H.requireHurricaneAccount(ctx);
  const h = H.ensure(account || {});
  if (account) ctx.savePlayer();

  return {
    setting: {
      token_id: 1502,
      token_num: h.tokens,
      skip_num: 1,
      skip_star: 0
    },
    level_shows: [
      { checkpoint_id: 1, level_id: 1, title_key: 'HURRICANEB_LEVEL_1_1' },
      { checkpoint_id: 1, level_id: 2, title_key: 'HURRICANEB_LEVEL_1_2' },
      { checkpoint_id: 1, level_id: 3, title_key: 'HURRICANEB_LEVEL_1_3' },
      { checkpoint_id: 1, level_id: 4, title_key: 'HURRICANEB_LEVEL_1_4' }
    ]
  };
}

module.exports = {
  endpoint: 'GetHurricaneBSetting',
  reqType: 'Empty',
  resType: 'CSHurricaneBSettingRes',
  handler
};
