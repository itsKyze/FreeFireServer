'use strict';

// Battle Royale ranked (Bermuda) state. The account already has the generic
// BR rank fields `rank` / `ranking_points`; this helper keeps those fields
// authoritative instead of mixing them with the separate BO/CS ladder.

const SEASON_ID = 1;
const SEASON_START = Math.floor(new Date('2026-09-12T00:00:00Z').getTime() / 1000);
const SEASON_END = Math.floor(new Date('2027-05-20T23:59:59Z').getTime() / 1000);
const BR_GAME_MODE = 1;
const BR_RANKED_MATCH_MODE = 2;
const BR_MAP_ID = 1; // Bermuda

function n(v, fallback = 0) {
  const x = Number(v);
  return Number.isFinite(x) ? Math.max(0, Math.trunc(x)) : fallback;
}

function state(account) {
  return {
    season_id: n(account && account.br_ranking_season_id, SEASON_ID) || SEASON_ID,
    rank: Math.max(1, n(account && account.rank, 1)),
    ranking_points: n(account && account.ranking_points, 0),
    max_rank: Math.max(1, n(account && (account.max_rank || account.rank), 1)),
    peak_rank_pos: n(account && account.peak_rank_pos, 0),
    show_rank: !account || account.show_rank !== false,
    match_token_num: n(account && account.match_token_num, 0),
    ranking_bot_points: n(account && account.ranking_bot_points, 0)
  };
}

function playerInfo(account) {
  const s = state(account);
  return {
    account_id: Number(account && (account.uid || account.account_id) || 0),
    season_id: s.season_id,
    rank: s.rank,
    max_rank: s.max_rank,
    ranking_points: s.ranking_points,
    show_rank: s.show_rank,
    match_token_num: s.match_token_num,
    ranking_bot_points: s.ranking_bot_points,
    peak_rank_pos: s.peak_rank_pos
  };
}

function seasonInfo() {
  return {
    id: SEASON_ID,
    open_time: SEASON_START,
    end_time: SEASON_END,
    season_name: 'КОРОЛЕВСКАЯ БИТВА РЕЙТИНГ 2027',
    starting_ranking_points: 1000,
    map_id: String(BR_MAP_ID),
    season_award_id: 0,
    season_award_rank: 0,
    season_award_url: '',
    season_bg_url: '',
    season_peak_award_id: 0,
    season_peak_award_rank: 0,
    heroic_mark_switch: false
  };
}

function rankAwards() {
  return [];
}

function masterLevels() {
  return [{
    rank_master_level: 1,
    lower_bound: 0,
    upper_bound: 100000,
    season_id: SEASON_ID
  }];
}

function isBRRanked(mode) {
  return !!mode && Number(mode.game_mode) === BR_GAME_MODE && Number(mode.match_mode) === BR_RANKED_MATCH_MODE;
}

module.exports = {
  SEASON_ID,
  SEASON_START,
  SEASON_END,
  BR_GAME_MODE,
  BR_RANKED_MATCH_MODE,
  BR_MAP_ID,
  state,
  playerInfo,
  seasonInfo,
  rankAwards,
  masterLevels,
  isBRRanked
};
