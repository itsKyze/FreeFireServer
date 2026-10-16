'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

const MAX_MEMBERS = 4;
const PROCESS_PER_LEVEL = 1;
const PROCESS_PER_LOOP_REWARD = 4;
const AWARD_TYPE_GEMS = 3; // proto AwardType::GEMS
const AWARD_ID = 0;
const AWARD_NUM = 1000;
const EVENT_REWARD_REASON = 146; // TransReason::LIMITED_EVENT_HURRICANEB

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isSafeInteger(n) && n >= 0 ? n : fallback;
}

function now() {
  return Math.floor(Date.now() / 1000);
}

function ensure(account) {
  if (!account.hurricane_b || typeof account.hurricane_b !== 'object') {
    account.hurricane_b = {};
  }
  const h = account.hurricane_b;
  if (!Array.isArray(h.missions)) h.missions = [];
  if (!Array.isArray(h.member_ids)) h.member_ids = [Number(account.uid)];
  if (!h.member_ids.length) h.member_ids = [Number(account.uid)];
  h.member_ids = [...new Set(h.member_ids.map(Number).filter(Number.isSafeInteger))];
  if (h.member_ids.length > MAX_MEMBERS) h.member_ids = h.member_ids.slice(0, MAX_MEMBERS);
  if (!Number.isSafeInteger(Number(h.team_id)) || Number(h.team_id) < 0) h.team_id = 0;
  h.team_id = Number(h.team_id);
  h.team_process = num(h.team_process, 0);
  h.claimed_process = num(h.claimed_process, 0);
  h.tokens = num(h.tokens, 999);
  h.skip_count = num(h.skip_count, 0);
  if (!Array.isArray(h.started_levels)) h.started_levels = [];
  if (!Array.isArray(h.claimed_rewards)) h.claimed_rewards = [];
  return h;
}

function levelCheckpoint(levelId) {
  const id = num(levelId, 0);
  if (!id) return 1;
  // The 1.69.1 UI uses levels such as 1-1, 1-2, 1-3, 1-4. We keep the
  // checkpoint stable for both compact IDs (11..14) and arbitrary client IDs.
  if (id >= 10 && id < 100) return Math.floor(id / 10) || 1;
  return Math.floor((id - 1) / 4) + 1;
}

function findMission(h, levelId) {
  return h.missions.find((m) => Number(m.mission_id) === Number(levelId));
}

function upsertMission(h, levelId, stars) {
  const id = num(levelId, 0);
  const score = Math.max(0, Math.min(3, num(stars, 0)));
  let m = findMission(h, id);
  if (!m) {
    m = { checkpoint_id: levelCheckpoint(id), mission_id: id, star_number: score };
    h.missions.push(m);
  } else {
    // Never reduce an already earned score.
    m.star_number = Math.max(num(m.star_number, 0), score);
  }
  return m;
}

function totalStars(account) {
  const h = ensure(account);
  return h.missions.reduce((sum, m) => sum + num(m.star_number, 0), 0);
}

function teamIdOf(account) {
  return num(ensure(account).team_id, 0);
}

async function accountsByIds(ids) {
  const repo = getRepo();
  if (typeof repo.getByIds === 'function') return repo.getByIds(ids);
  const out = [];
  for (const id of ids) {
    const a = await repo.getById(id);
    if (a) out.push(a);
  }
  return out;
}

async function teamMembers(account) {
  const h = ensure(account);
  const ids = h.member_ids.length ? h.member_ids : [Number(account.uid)];
  const accounts = await accountsByIds(ids);
  const byId = new Map(accounts.map((a) => [Number(a.uid), a]));
  if (!byId.has(Number(account.uid))) byId.set(Number(account.uid), account);

  return ids.map((id) => {
    const a = byId.get(Number(id));
    return {
      account_id: Number(id),
      nickname: a?.nickname || '',
      star_count: a ? totalStars(a) : 0,
      have_ep: !!(a && (a.elite_pass || a.owned_elite_pass || a.owned_fp_challenge))
    };
  });
}

function settings() {
  return {
    max_member_num: MAX_MEMBERS,
    process_per_level: PROCESS_PER_LEVEL,
    invite_bg: '',
    process_per_loop_reward: PROCESS_PER_LOOP_REWARD,
    award_type: AWARD_TYPE_GEMS,
    award_id: AWARD_ID,
    award_num: AWARD_NUM,
    award_expire_time: 0
  };
}

function defaultLevelShows() {
  return [1, 2, 3, 4].map((n) => ({
    checkpoint_id: 1,
    level_id: 10 + n,
    title_key: `HURRICANEB_LEVEL_1_${n}`
  }));
}

function defaultCheckpoint(levelIds) {
  const ids = Array.isArray(levelIds) && levelIds.length ? levelIds.map(num).filter(Boolean) : [11, 12, 13, 14];
  const mapsShape = ids.map((levelId) => ({
    level_id: levelId,
    map_lines: []
  }));
  const mapsConfig = ids.map((levelId) => ({
    level_id: levelId,
    ele_lines: []
  }));
  const randomDescs = ids.map((levelId) => ({
    level_id: levelId,
    elements: [],
    targets: [],
    steps_required_1: 0,
    steps_required_2: 0,
    total_steps: 0
  }));
  return { maps_shape: mapsShape, maps_config: mapsConfig, random_descs: randomDescs };
}

function emptyExchange() {
  return {
    trans_id: 0,
    add_item_list: [],
    del_item_list: [],
    coins_delta: 0,
    gems_delta: 0,
    gop_gems_delta: 0,
    reason: EVENT_REWARD_REASON,
    sub_reason: 0,
    gop_gems: 0,
    gop_total_topup: 0,
    gop_total_free: 0,
    exchangeAward: [],
    check_bundle: false
  };
}

function requireHurricaneAccount(ctx) {
  const account = requireAccount(ctx);
  if (!account) return null;
  ensure(account);
  return account;
}

module.exports = {
  MAX_MEMBERS,
  PROCESS_PER_LEVEL,
  PROCESS_PER_LOOP_REWARD,
  AWARD_TYPE_GEMS,
  AWARD_ID,
  AWARD_NUM,
  EVENT_REWARD_REASON,
  num,
  now,
  ensure,
  levelCheckpoint,
  findMission,
  upsertMission,
  totalStars,
  teamIdOf,
  accountsByIds,
  teamMembers,
  settings,
  defaultLevelShows,
  defaultCheckpoint,
  emptyExchange,
  requireHurricaneAccount
};
