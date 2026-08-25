/**
 * GetEPInfo  (Empty -> CSGetEPInfoRes)
 *
 * Ported verbatim from ported_5.js (handleGetEPInfo).
 * reference: build_get_ep_info_protobuf @ htpp.py:3260.
 *
 * EP46 = Planet Rogue Badge (1001000046)
 * Shows 2 passes: Elite Pass (owned_pass) + Elite Pass Plus (owned_fp_challenge)
 */

'use strict';

const { requireAccount } = require('./_shared');

function handleGetEPInfo(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const now = Math.floor(Date.now() / 1000);

  // EP season 46 = Planet Rogue. Override via EP_EVENT_ID env or account field.
  const epEventId = account.ep_event_id
    || Number(process.env.EP_EVENT_ID)
    || 46; // Planet Rogue default

  const count = account.ep_badge_count || 999;

  // ── Reward track: 50 free levels (is_ep:0) + 50 Elite levels (is_ep:1) ──────
  // is_ep: 0 = Free Pass rewards (everyone)
  // is_ep: 1 = Elite Pass rewards (owned_pass)
  // is_ep: 2 = Elite Pass PLUS rewards (owned_fp_challenge)
  const rewards = [];
  for (let level = 1; level <= 50; level++) {
    // Free tier
    rewards.push({ unlock_id: level, is_ep: 0 });
    // Elite Pass tier (first pass)
    rewards.push({ unlock_id: level + 100, is_ep: 1 });
    // Elite Pass Plus tier (second pass - منضم 2)
    rewards.push({ unlock_id: level + 200, is_ep: 2 });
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
    // ── Pass ownership: true = owns Elite Pass, true = owns Elite Pass Plus ──
    owned_pass: true,          // Elite Pass (الفيرباص الأول)
    owned_fp_challenge: true,  // Elite Pass Plus (الفيرباص الثاني)

    ep_event_id: epEventId,    // 46 = Planet Rogue

    start_time: account.ep_start_time  || (now - 30 * 86400),
    end_time:   account.ep_end_time    || (now + 365 * 86400),

    // Planet Rogue badge id = 1001000000 + 46 = 1001000046
    ep_badge: 1001000000 + epEventId,

    gold_limit_improved:        count,
    fp_challenge_item:          count,
    purchase_badge_count_today: count,
    week:                       count,

    daily_reset_time: Math.floor((now + 86400) / 86400) * 86400,

    epid_preorder:           account.epid_preorder           || 0,
    ep_preorder_start_time:  account.ep_preorder_start_time  || 0,
    ep_preorder_end_time:    account.ep_preorder_end_time    || 0,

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
