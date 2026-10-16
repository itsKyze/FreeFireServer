'use strict';

const { requireAccount } = require('./_shared');
const { EP_EVENT_ID, EP_MISSIONS, ensureState } = require('../ep/missions');
const { CURRENT_BADGE_ID, ensureCurrentBadge } = require('../ep/badges');

const STATUS = Object.freeze({ ONGOING: 0, REACHED: 1, CLAIMED: 2 });

function uint(v, fallback = 0) {
  const n = Number(v);
  return Number.isSafeInteger(n) && n >= 0 ? n : fallback;
}

function challengeState(account) {
  return ensureState(account);
}

function makeChallenge(state, mission, now) {
  const raw = state[mission.id] || {};
  const current = Math.min(mission.target, uint(raw.current, 0));
  const status = raw.status === STATUS.CLAIMED
    ? STATUS.CLAIMED
    : current >= mission.target ? STATUS.REACHED : STATUS.ONGOING;

  return {
    challenge_id: mission.id,
    status,
    update_time: uint(raw.update_time, now),
    role_condition: [],
    count_type: mission.condition,
    player_count: 0,
    conditions: [{
      condition_type: mission.condition,
      current_value: current,
      target_value: mission.target,
      sub_condition: []
    }],
    match_mode: 0,
    date: 0,
    challenge_type: 0,
    special_challenge: 0,
    daily_count: current,
    is_daily_quest: !!mission.daily,
    is_unfinished_daily_quest: status !== STATUS.CLAIMED && status !== STATUS.REACHED,
    max_daily_count: mission.target,
    week_id: 1,
    game_modes: [15]
  };
}

function handleGetEPInfo(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const now = Math.floor(Date.now() / 1000);
  const { currentCount: count, changed: badgeChanged } = ensureCurrentBadge(account);
  const epEventId = EP_EVENT_ID;
  account.ep_event_id = EP_EVENT_ID;
  const state = challengeState(account);

  const claimedRewards = account.ep_claimed_rewards && typeof account.ep_claimed_rewards === 'object'
    ? account.ep_claimed_rewards
    : {};
  const rewards = [];
  // 1.69.1 reward IDs are configuration IDs, not the medal count shown in the UI:
  //   free track: 1..50   -> 5..250 medals
  //   elite track: 101..150 -> 5..250 medals
  // Sending 195/200/... as unlock_id makes the client see unknown reward IDs,
  // which is why the cards stay locked even when the medal counter is high.
  for (let tier = 1; tier <= 50; tier += 1) {
    const threshold = tier * 5;
    const freeId = tier;
    const eliteId = tier + 100;
    rewards.push({
      unlock_id: freeId,
      status: claimedRewards[`${freeId}:0`] ? STATUS.CLAIMED : (count >= threshold ? STATUS.REACHED : STATUS.ONGOING),
      is_ep: 0
    });
    rewards.push({
      unlock_id: eliteId,
      status: claimedRewards[`${eliteId}:1`] ? STATUS.CLAIMED : (account.elite_pass && count >= threshold ? STATUS.REACHED : STATUS.ONGOING),
      is_ep: 1
    });
  }

  // Mission progress is persistent in account state and is updated by match settlement.
  // Training and Battle Royale never increment these missions.
  const challenges = EP_MISSIONS.map((mission) => makeChallenge(state, mission, now));

  const reached = challenges.filter((x) => x.status === STATUS.REACHED || x.status === STATUS.CLAIMED).length;
  if ((badgeChanged || account.ep_event_id !== EP_EVENT_ID) && ctx && typeof ctx.savePlayer === 'function') ctx.savePlayer();
  const startTime = uint(account.ep_start_time, 0) || now;
  const endTime = uint(account.ep_end_time, 0) || (now + 30 * 86400);
  const dailyReset = Math.floor((now + 86400) / 86400) * 86400;
  const week = uint(account.ep_week, 1);

  return {
    owned_pass: !!account.elite_pass,
    rewards,
    challenges,
    ep_event_id: epEventId,
    start_time: startTime,
    end_time: endTime,
    ep_badge: CURRENT_BADGE_ID,
    gold_limit_improved: count,
    fp_challenge_item: count,
    owned_fp_challenge: account.owned_fp_challenge != null ? !!account.owned_fp_challenge : true,
    purchase_badge_count_today: uint(account.purchase_badge_count_today, 0),
    week,
    daily_reset_time: dailyReset,
    epid_preorder: uint(account.epid_preorder, 0),
    ep_preorder_start_time: uint(account.ep_preorder_start_time, 0),
    ep_preorder_end_time: uint(account.ep_preorder_end_time, 0),
    daily_challenge_completed_cnt: reached,
    elite_challenge_completed_cnt: reached,
    veteran_challenge_completed_cnt: reached,
    subscription_start_time: uint(account.subscription_start_time, 0),
    subscription_end_time: uint(account.subscription_end_time, 0),
    purchase_ep_count: uint(account.purchase_ep_count, 0),
    ep_max_reward_claimed_badge: uint(account.ep_max_reward_claimed_badge, 0),
    daily_rewards_status: Array.isArray(account.daily_rewards_status) ? account.daily_rewards_status : [],
    weekly_process: Array.isArray(account.weekly_process) ? account.weekly_process : []
  };
}

module.exports = {
  endpoint: 'GetEPInfo',
  reqType: 'Empty',
  resType: 'CSGetEPInfoRes',
  handler: handleGetEPInfo
};
