/**
 * ChooseShow  (CSChooseShowReq -> CSGetSelectedItemsRes)
 *
 * Ported from ported_4.js (handleChooseShow). reference handle_ChooseShow @
 * htpp.py:7471 — persist the equipped "shows" onto the account's selected_items,
 * then echo back the full SelectedItems.
 *
 * (registered with no explicit types in the source, so reqType/resType are null
 * and resolved from endpoint_map.json by the router.)
 */

'use strict';

const { requireAccount, buildSelectedItems } = require('./_shared');

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const shows = Array.isArray(reqObj.shows) ? reqObj.shows.map(Number) : [];

  if (!account.selected_items) account.selected_items = {};
  account.selected_items.shows = shows;
  ctx.savePlayer();

  return { items: buildSelectedItems(account) };
}

module.exports = {
  endpoint: 'ChooseShow',
  reqType: null,
  resType: null,
  handler
};
