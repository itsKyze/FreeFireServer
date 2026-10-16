'use strict';

/**
 * BO (CS Ranking) — separate from ordinary БИТВА ОТРЯДОВ.
 *
 * Client contract from proto.proto:
 *   CSPlayerCSRankingInfoRes
 *   CSRankingInfo
 *   CSRankingSeasonInfoDesc
 *   CSRankDesc / CSRankAwardsDesc
 *
 * This project exposes BO РЕЙТИНГ as:
 *   game_mode = 15
 *   match_mode = 6
 *
 * Rank ladder requested by the server owner:
 *   21 ranks: 5 .. 25
 *   start at rank 5 / 0 stars
 *   every BO-RATING victory = +1 star
 *   5 stars => promote one rank and reset stars to 0
 *   rank 25 is the cap
 *
 * Ordinary CS (match_mode=1), BR, Training and other modes never touch this state.
 */

const { normalizeBORank, normalizeBOStars, boRankingPoints, BO_RANK_MIN, BO_RANK_MAX, BO_STARS_PER_RANK } = require('../utils/csrank');

const SEASON_ID = 1;
const SEASON_START = Math.floor(new Date('2026-09-12T00:00:00Z').getTime() / 1000);
const SEASON_END = Math.floor(new Date('2027-05-20T23:59:59Z').getTime() / 1000);

const MIN_RANK = BO_RANK_MIN;
const MAX_RANK = BO_RANK_MAX;
const RANK_COUNT = MAX_RANK - MIN_RANK + 1;
const STARS_PER_RANK = BO_STARS_PER_RANK;

function n(v, fallback = 0) {
  const x = Number(v);
  return Number.isFinite(x) ? Math.max(0, Math.trunc(x)) : fallback;
}

function defaultState() {
  return {
    season_id: SEASON_ID,
    ranking_points: 0,
    rank: MIN_RANK,
    star: 0,
    max_rank: MIN_RANK,
    peak_rank_pos: 0,
    games_played: 0,
    wins: 0,
    kills: 0,
    deaths: 0,
    damage: 0,
    hang_ups: 0,
    is_hang_up_ban: false,
    star_protect_points: 0,
    bo_ranking_bot_points: 0
  };
}

function normalize(account) {
  if (!account) return defaultState();

  const raw = account.bo_ranking && typeof account.bo_ranking === 'object'
    ? account.bo_ranking
    : {};

  // `cs_ranking` was used by earlier builds of this custom mode; migrate it
  // only when the explicit BO state is absent, never from BR account.rank.
  const legacy = account.cs_ranking && typeof account.cs_ranking === 'object' ? account.cs_ranking : {};
  const hasBO = account.bo_ranking && typeof account.bo_ranking === 'object';
  let rank = normalizeBORank(raw.rank ?? (hasBO ? account.bo_rank : legacy.rank) ?? account.bo_rank ?? MIN_RANK);
  let star = normalizeBOStars(raw.star ?? (hasBO ? account.bo_star : legacy.star) ?? account.bo_star ?? 0);

  const state = {
    ...defaultState(),
    ...raw,
    season_id: SEASON_ID,
    rank,
    star,
    max_rank: Math.min(MAX_RANK, Math.max(MIN_RANK, n(raw.max_rank, rank))),
    ranking_points: boRankingPoints(rank, star),
    games_played: n(raw.games_played),
    wins: n(raw.wins),
    kills: n(raw.kills),
    deaths: n(raw.deaths),
    damage: n(raw.damage),
    hang_ups: n(raw.hang_ups),
    peak_rank_pos: n(raw.peak_rank_pos),
    star_protect_points: n(raw.star_protect_points),
    bo_ranking_bot_points: n(raw.bo_ranking_bot_points),
    is_hang_up_ban: !!raw.is_hang_up_ban
  };

  account.bo_ranking = state;
  // Compatibility mirrors used by existing account/profile code.
  account.bo_rank = state.rank;
  account.bo_star = state.star;
  account.bo_ranking_points = state.ranking_points;
  return state;
}

function isBORating(match) {
  if (!match) return false;
  return Number(match.game_mode) === 15 && Number(match.match_mode) === 6;
}

/**
 * Apply one already-validated BO-RATING result to an account object.
 * This function is intentionally idempotency-free; the DB ledger must guard it.
 */
function applyResult(account, result) {
  const s = normalize(account);
  const win = !!result.win;

  s.games_played += 1;
  if (win) {
    s.wins += 1;

    // Exactly one star per BO-RATING victory.
    if (s.rank < MAX_RANK) {
      s.star += 1;
      if (s.star >= STARS_PER_RANK) {
        s.star = 0;
        s.rank = Math.min(MAX_RANK, s.rank + 1);
      }
    } else {
      // At the final rank victories do not overflow the visible star counter.
      s.star = Math.min(STARS_PER_RANK - 1, s.star + 1);
    }
  }

  s.kills += n(result.kills);
  s.deaths += n(result.deaths);
  s.damage += n(result.damage);
  s.ranking_points = boRankingPoints(s.rank, s.star);
  s.max_rank = Math.max(n(s.max_rank, MIN_RANK), s.rank);

  account.bo_ranking = s;
  account.bo_rank = s.rank;
  account.bo_star = s.star;
  account.bo_ranking_points = s.ranking_points;

  return s;
}

function playerInfo(account) {
  const s = normalize(account);
  return {
    account_id: Number(account.uid || account.account_id || 0),
    season_id: SEASON_ID,
    rank: s.rank,
    max_rank: s.max_rank,
    ranking_points: s.ranking_points,
    show_rank: account.show_rank !== false,
    star: s.star,
    hang_ups: s.hang_ups,
    is_hang_up_ban: !!s.is_hang_up_ban,
    star_protect_points: s.star_protect_points,
    games_played: s.games_played,
    peak_rank_pos: s.peak_rank_pos,
    bo_ranking_bot_points: s.bo_ranking_bot_points
  };
}

function seasonInfo() {
  return {
    id: SEASON_ID,
    open_time: SEASON_START,
    end_time: SEASON_END,
    season_name: 'BO РЕЙТИНГ 2027',
    starting_ranking_point: 0,
    map_id: '1',
    season_award_id: 0,
    season_award_rank: MAX_RANK,
    season_award_url: '',
    season_bg_url: '',
    season_peak_award_id: 0,
    season_peak_award_rank: MAX_RANK,
    heroic_mark_switch: false
  };
}

function rankDescriptions() {
  const out = [];
  for (let rank = MIN_RANK; rank <= MAX_RANK; rank += 1) {
    const lower = (rank - MIN_RANK) * STARS_PER_RANK;
    out.push({
      rank,
      rank_desc: `BO РЕЙТИНГ ${rank}`,
      rank_name: `Ранг ${rank}`,
      rank_up_star: STARS_PER_RANK,
      lower_bound: lower,
      upper_bound: lower + STARS_PER_RANK - 1,
      is_streak_bonus: false,
      is_rank_protect: false,
      achieve_protection_score: 0,
      heroic_mark_switch: false
    });
  }
  return out;
}

function rankAwards() {
  const out = [];
  for (let rank = MIN_RANK; rank <= MAX_RANK; rank += 1) {
    // CSRankAwardsDesc -> repeated AwardDesc. AwardType_GEMS is enum value 3.
    const gemAward = {
      award_type: 3,
      award_id: 0,
      award_num: 15000,
      award_max_num: 15000,
      award_expire_time: 0
    };
    out.push({
      rank,
      level_awards: [{ ...gemAward }],
      season_awards: [],
      rank_master_level: rank
    });
  }
  return out;
}

function masterLevels() {
  return [{
    rank_master_level: 1,
    lower_bound: (MIN_RANK - MIN_RANK) * STARS_PER_RANK,
    upper_bound: (MAX_RANK - MIN_RANK + 1) * STARS_PER_RANK - 1,
    season_id: SEASON_ID
  }];
}

module.exports = {
  SEASON_ID,
  SEASON_START,
  SEASON_END,
  MIN_RANK,
  MAX_RANK,
  RANK_COUNT,
  STARS_PER_RANK,
  isBORating,
  normalize,
  applyResult,
  playerInfo,
  seasonInfo,
  rankDescriptions,
  rankAwards,
  masterLevels
};
