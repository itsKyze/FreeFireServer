/**
 * OpenTreasureBox (CSOpenTreasureBoxReq -> CSOpenTreasureBoxRes)
 *
 * Proto-confirmed request fields:
 *   treasure_id, trans_id, box_type, can_get_unique, item_cnt,
 *   is_crate_treasure, is_auto_open.
 *
 * For the private server the chest reward is fixed: 10,000 diamonds.
 * Diamonds are persisted in both the account headline and wallet state.
 */
'use strict';

const { requireAccount, nowSecs } = require('./_shared');

const TREASURE_GEMS_REWARD = 10000;

function handleOpenTreasureBox(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const before = Math.max(0, Number(account.gems || (account.wallet && account.wallet.gems) || 0));
  const after = before + TREASURE_GEMS_REWARD;

  account.gems = after;
  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.gems = after;
  account.wallet.coins = Number(account.coins || account.wallet.coins || 0);

  ctx.savePlayer();

  ctx.logger.info(
    `[treasure] OpenTreasureBox uid=${account.uid} treasure_id=${Number(reqObj && reqObj.treasure_id || 0)} ` +
    `box_type=${Number(reqObj && reqObj.box_type || 0)} item_cnt=${Number(reqObj && reqObj.item_cnt || 0)} ` +
    `gems=${before}->${after} reward=${TREASURE_GEMS_REWARD}`
  );

  return {
    awards: {
      items: [],
      coins: 0,
      gems: TREASURE_GEMS_REWARD,
      exps: 0,
      activeness: 0,
      accelerators: 0
    },
    left_box_num: 0,
    exchangedAwards: []
  };
}

module.exports = {
  endpoint: 'OpenTreasureBox',
  reqType: 'CSOpenTreasureBoxReq',
  resType: 'CSOpenTreasureBoxRes',
  handler: handleOpenTreasureBox
};
