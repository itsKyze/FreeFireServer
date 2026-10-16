'use strict';

// Fixed test/admin account requested for client-side UI verification.
// Only account 10000152 is affected.
const SPECIAL_UID = 10000152;
const SPECIAL_NICKNAME = '[FF0000]KIR';
const SPECIAL_EP_BADGE_COUNT = 1280372;
const GRANDMASTER_RANK = 25;
const GRANDMASTER_STAR = 4;
const GRANDMASTER_POINTS = 104;

function isSpecial(account) {
  return Number(account && (account.uid || account.account_id)) === SPECIAL_UID;
}

function applySpecialAccount(account) {
  if (!isSpecial(account)) return false;

  let changed = false;
  const set = (key, value) => {
    if (account[key] !== value) {
      account[key] = value;
      changed = true;
    }
  };

  set('role', 100);
  set('nickname', SPECIAL_NICKNAME);
  set('ep_legacy_badge_count', SPECIAL_EP_BADGE_COUNT);
  set('ep_current_badge_count', 0);
  set('ep_badge_id', 1001000044);
  set('ep_badge_count', 0);
  set('ep_event_id', 44);
  set('ep_migrated_to_ep44', true);

  // Keep both the legacy ranking fields and the separate BO/CS rating state at
  // the same Grandmaster ceiling so different client screens cannot fall back
  // to an older rank source.
  set('rank', GRANDMASTER_RANK);
  set('ranking_points', GRANDMASTER_POINTS);
  set('cs_rank', GRANDMASTER_RANK);
  set('cs_star', GRANDMASTER_STAR);
  set('cs_ranking_points', GRANDMASTER_POINTS);
  set('bo_rank', GRANDMASTER_RANK);
  set('bo_star', GRANDMASTER_STAR);
  set('bo_ranking_points', GRANDMASTER_POINTS);

  const cs = account.cs_ranking && typeof account.cs_ranking === 'object' ? account.cs_ranking : {};
  account.cs_ranking = {
    ...cs,
    season_id: Number(cs.season_id || 1),
    rank: GRANDMASTER_RANK,
    max_rank: GRANDMASTER_RANK,
    star: GRANDMASTER_STAR,
    ranking_points: GRANDMASTER_POINTS,
    show_rank: true
  };

  const bo = account.bo_ranking && typeof account.bo_ranking === 'object' ? account.bo_ranking : {};
  account.bo_ranking = {
    ...bo,
    season_id: Number(bo.season_id || 1),
    rank: GRANDMASTER_RANK,
    max_rank: GRANDMASTER_RANK,
    star: GRANDMASTER_STAR,
    ranking_points: GRANDMASTER_POINTS,
    show_rank: true
  };

  return true;
}

module.exports = {
  SPECIAL_UID,
  SPECIAL_NICKNAME,
  SPECIAL_EP_BADGE_COUNT,
  GRANDMASTER_RANK,
  GRANDMASTER_STAR,
  GRANDMASTER_POINTS,
  isSpecial,
  applySpecialAccount
};
