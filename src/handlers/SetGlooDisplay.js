'use strict';

const { requireAccount } = require('./_shared');

/** Persist the selected gloo-wall display/skin used by the match handoff. */
function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const id = Number(reqObj && reqObj.gloo_display_id || 0);
  if (!Number.isSafeInteger(id) || id < 0) {
    ctx.ret = 2;
    return {};
  }

  account.selected_items = account.selected_items || {};
  account.selected_items.gloo_display = id;
  ctx.savePlayer();
  ctx.logger.info(`[SetGlooDisplay] uid=${account.uid} gloo_display=${id}`);
  return {};
}

module.exports = {
  endpoint: 'SetGlooDisplay',
  reqType: 'CSSetGlooDisplayReq',
  resType: 'Empty',
  handler
};
