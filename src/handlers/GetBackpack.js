/**
 * GetBackpack  (CSGetBackpackReq -> CSGetBackpackRes)
 * reference: get_backpack @ htpp.py:3135 — return the player's wallet,
 * selected_items (synced from the selected profile) and backpack items.
 *
 * Ported from ported_0.js (handleGetBackpack), preserving logic exactly.
 */

'use strict';

const path = require('path');
const { requireAccount, selectedProfile, buildSelectedItems } = require('./_shared');
const GLOBAL_ITEMS = require(path.join(__dirname, '..', '..', 'config', 'items.json')).items;

function handleGetBackpack(reqObj, ctx) {
    const account = requireAccount(ctx);
    if (!account) return {};

    const prof = selectedProfile(account);
    if (prof) {
        account.selected_items = account.selected_items || {};
        account.selected_items.avatar_id = prof.avatar_id;
        account.selected_items.skin_color = prof.skin_color;
        account.selected_items.clothes = Array.isArray(prof.clothes) ? prof.clothes : [];
        ctx.savePlayer();
    }

    const wallet = account.wallet || {
        coins: account.coins || 999999,
        gems: account.gems || 999999
    };
    if (!wallet.coins) wallet.coins = 999999;
    if (!wallet.gems) wallet.gems = 999999;

    let items = GLOBAL_ITEMS;

    const epBadgeId = account.ep_badge_id || 1001000046;
    const epBadgeCount = account.ep_badge_count || 999;

    ctx.logger.info(`[backpack] GetBackpack uid=${account.uid} epBadgeId=${epBadgeId} epBadgeCount=${epBadgeCount} size=${items.length}`);

    // Elite Pass season badges live in the 1001000xxx family (id = 1001000000 +
    // season). items.json ships every past season (1001000001..1001000055) AND a
    // special badge at 1001000100, so without this the backpack surfaces several EP
    // badges at once (the "badge shows twice" bug). The old ..1001000099 bound let
    // 1001000100 slip through → a second badge survived next to the active one.
    // Drop the WHOLE 1001000001..1001000999 family and re-add only the active season
    // below → exactly one EP badge. (Megaphones 1001000001..1001000003 fall in this
    // range but the megaphone block that follows re-adds them.)
    items = items.filter(item => !(item.id >= 1001000001 && item.id <= 1001000999));

    ctx.logger.info(`[backpack] GetBackpack uid=${account.uid} filtered size=${items.length}`);
    if (epBadgeCount > 0) {
        items.push({
            id: epBadgeId,
            cnt: epBadgeCount,
            expire_time: 0,
            left_use_times: -1,
            history_owned_cnt: epBadgeCount,
            item_status: 1
        });
    }

    const megaphoneItemIds = [1001000001, 1001000002, 1001000003, 907000010];
    for (const mId of megaphoneItemIds) {
        const found = items.find(it => it.id === mId);
        if (found) {
            found.cnt = 999;
            found.history_owned_cnt = 999;
            found.item_status = 1;
        } else {
            items.push({
                id: mId,
                cnt: 999,
                expire_time: 0,
                left_use_times: -1,
                history_owned_cnt: 999,
                item_status: 1
            });
        }
    }

    ctx.logger.info(`[backpack] GetBackpack uid=${account.uid} final size=${items.length}`);
    return {
        wallet: {
            coins: wallet.coins || 0,
            gems: wallet.gems || 0
        },
        selected_items: buildSelectedItems(account),
        items
    };
}

module.exports = {
  endpoint: 'GetBackpack',
  reqType: 'CSGetBackpackReq',
  resType: 'CSGetBackpackRes',
  handler: handleGetBackpack
};
