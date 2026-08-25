'use strict';

/**
 * GetEPInfo  (Empty -> CSGetEPInfoRes)
 *
 * EP44 = Badge #4 in the badge album.
 * Shows one Elite Pass only — Elite Pass Plus is disabled.
 */

const { requireAccount } = require('./_shared');

function handleGetEPInfo(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const now = Math.floor(Date.now() / 1000);

  // EP season 44. Override via EP_EVENT_ID env var or per-account field.
  const epEventId = account.ep_event_id
    || Number(process.env.EP_EVENT_ID)
    || 44;

  const count = account.ep_badge_count || 999;

  // Reward track:
  //   is_ep: 0 = Free Pass tier  (visible to everyone)
  //   is_ep: 1 = Elite Pass tier (requires owned_pass = true)
  // NOTE: is_ep:2 (Elite Pass Plus) is intentionally omitted
  //       to prevent the client from rendering a second pass tab.
  const rewards = [];
  for (let level = 1; level <= 50; level++) {
    rewards.push({ unlock_id: level,       is_ep: 0 }); // Free tier
    rewards.push({ unlock_id: level + 100, is_ep: 1 }); // Elite Pass tier
  }

  const challenges = [
    { challenge_id: 1, update_time: now, count_type: 3,  is_daily_quest: true, max_daily_count: 1, daily_count: 0, status: 2 },
    { challenge_id: 2, update_time: now, count_type: 16, is_daily_quest: true, max_daily_count: 1, daily_count: 0, status: 2 },
    { challenge_id: 3, update_time: now, count_type: 14, week_id: 1, status: 2 },
    { challenge_id: 4, update_time: now, count_type: 24, week_id: 1, status: 2 },
    { challenge_id: 5, update_time: now, count_type: 70, status: 2 },
    { challenge_id: 6, update_time: now, count_type: 20, status: 2 }
  ];

  return {
    owned_pass:         true,   // Elite Pass enabled (single pass)
    owned_fp_challenge: false,  // Elite Pass Plus disabled (hide second pass tab)

    ep_event_id: epEventId,     // 44

    start_time: account.ep_start_time || (now - 30 * 86400),
    end_time:   account.ep_end_time   || (now + 365 * 86400),

    ep_badge: 1001000000 + epEventId, // 1001000044

    gold_limit_improved:        count,
    fp_challenge_item:          0,    // 0 = no Plus challenge items
    purchase_badge_count_today: count,
    week:                       count,

    daily_reset_time: Math.floor((now + 86400) / 86400) * 86400,

    epid_preorder:          account.epid_preorder          || 0,
    ep_preorder_start_time: account.ep_preorder_start_time || 0,
    ep_preorder_end_time:   account.ep_preorder_end_time   || 0,

    rewards,
    challenges
  };
}

module.exports = {
  endpoint: 'GetEPInfo',
  reqType: 'Empty',
  resType: 'CSGetEPInfoRes',
  handler: handleGetEPInfo
};
