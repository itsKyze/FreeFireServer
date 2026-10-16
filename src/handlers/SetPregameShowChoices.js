'use strict';

/**
 * SetPregameShowChoices
 *
 * CSSetPregameShowChoicesReq -> Empty
 *
 * The client sends the IDs of the pre-game/profile show choices selected by
 * the player. We intentionally do not validate the IDs here: availability is
 * controlled by the client content table, while the server's job is to
 * persist the player's selection and expose it through AccountInfoBasic.
 *
 * This also fixes the previous 404: the endpoint was present in cmd_map/proto
 * but had no real handler.
 */

const { requireAccount } = require('./_shared');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const choices = Array.isArray(reqObj && reqObj.pregame_show_choices)
    ? reqObj.pregame_show_choices
        .map((v) => Number(v))
        .filter((v) => Number.isFinite(v) && v >= 0)
    : [];

  if (!account.account_prefers || typeof account.account_prefers !== 'object') {
    account.account_prefers = {};
  }

  // Keep order and remove duplicates; the client treats this as the selected
  // pre-game show-choice list.
  account.account_prefers.pregame_show_choices = [...new Set(choices)];

  ctx.savePlayer();

  ctx.logger.info(
    `[SetPregameShowChoices] uid=${account.uid} choices=${account.account_prefers.pregame_show_choices.join(',')}`
  );

  // The proto endpoint has no response payload in this build.
  return {};
}

module.exports = {
  endpoint: 'SetPregameShowChoices',
  reqType: 'CSSetPregameShowChoicesReq',
  resType: 'Empty',
  handler
};
