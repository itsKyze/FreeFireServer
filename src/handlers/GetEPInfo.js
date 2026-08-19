/**
 * GetEPInfo  (Empty -> CSGetEPInfoRes)
 *
 * Ported verbatim from ported_5.js (handleGetEPInfo).
 * reference: build_get_ep_info_protobuf @ htpp.py:3260.
 */

'use strict';

const { requireAccount } = require('./_shared');

function handleGetEPInfo(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const now = Math.floor(Date.now() / 1000);
  // EP season id must be one the 1.70.x client knows, otherwise the reward track
  // renders empty (only the challenge list shows). Override via EP_EVENT_ID env.
  const epEventId = account.ep_event_id || Number(process.env.EP_EVENT_ID) || 45;
  const count = account.ep_badge_count || 999;

  const rewards = [];
  for (let level = 1; level <= 50; level++) {
    rewards.push({ unlock_id: level, is_ep: 0 });
    rewards.push({ unlock_id: level + 100, is_ep: 1 });
  }

  const challenges = [
    { challenge_id: 1, update_time: now, count_type: 3, is_daily_quest: true, max_daily_count: 1, daily_count: 0, status: 0 },
    { challenge_id: 2, update_time: now, count_type: 16, is_daily_quest: true, max_daily_count: 1, daily_count: 0, status: 0 },
    { challenge_id: 3, update_time: now, count_type: 14, week_id: 1, status: 0 },
    { challenge_id: 4, update_time: now, count_type: 24, week_id: 1, status: 0 },
    { challenge_id: 5, update_time: now, count_type: 70, status: 0 },
    { challenge_id: 6, update_time: now, count_type: 20, status: 0 }
  ];

  return {
    owned_pass: account.elite_pass != null ? !!account.elite_pass : true,
    owned_fp_challenge: account.owned_fp_challenge != null ? !!account.owned_fp_challenge : true,
    ep_event_id: epEventId,
    start_time: account.ep_start_time || (now - 30 * 86400),
    end_time: account.ep_end_time || (now + 365 * 86400),
    ep_badge: 1001000000 + epEventId,
    gold_limit_improved: count,
    fp_challenge_item: count,
    purchase_badge_count_today: count,
    week: count,
    daily_reset_time: (Math.floor((now + 86400) / 86400)) * 86400,
    epid_preorder: account.epid_preorder || 0,
    ep_preorder_start_time: account.ep_preorder_start_time || 0,
    ep_preorder_end_time: account.ep_preorder_end_time || 0,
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
