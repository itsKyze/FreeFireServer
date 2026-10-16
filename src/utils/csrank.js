'use strict';

/**
 * CS Ranked (Contra Squad Ranqueado) Logic & Progression for Free Fire 1.70.0.
 *
 * Rank IDs in Free Fire 1.70:
 *   1: Bronze I      2: Bronze II     3: Bronze III   (3 stars to rank up)
 *   4: Prata I       5: Prata II      6: Prata III    (3 stars to rank up)
 *   7: Ouro I        8: Ouro II       9: Ouro III     10: Ouro IV (4 stars)
 *   11: Platina I    12: Platina II   13: Platina III 14: Platina IV (4 stars)
 *   15: Diamante I   16: Diamante II  17: Diamante III 18: Diamante IV (5 stars)
 *   19: Mestre (Heroic)               (unlimited stars)
 *   20: Elite Mestre (Grandmaster I)  (unlimited stars)
 *   21: Desafiante (Grandmaster II)   (top leaderboard)
 */

const CS_TIER_NAMES = {
  1: 'Bronze I',
  2: 'Bronze II',
  3: 'Bronze III',
  4: 'Prata I',
  5: 'Prata II',
  6: 'Prata III',
  7: 'Ouro I',
  8: 'Ouro II',
  9: 'Ouro III',
  10: 'Ouro IV',
  11: 'Platina I',
  12: 'Platina II',
  13: 'Platina III',
  14: 'Platina IV',
  15: 'Diamante I',
  16: 'Diamante II',
  17: 'Diamante III',
  18: 'Diamante IV',
  19: 'Mestre',
  20: 'Elite Mestre',
  21: 'Desafiante'
};

/**
 * Normalizes any rank input to standard Free Fire CS rank 1..21.
 */
function toCSRankId(rank) {
  const num = Number(rank) || 1;
  if (num >= 201 && num <= 225) return num - 200;
  if (num >= 1 && num <= 25) return num;
  return 1;
}

/**
 * Converts rank to 1-based index (1..21).
 */
function fromCSRankId(rankId) {
  return toCSRankId(rankId);
}

/**
 * Returns how many stars are needed to rank up from the given CS rank.
 */
function getStarsToRankUp(rank) {
  const idx = toCSRankId(rank);
  if (idx <= 6) return 3;       // Bronze (1-3) & Silver (4-6) = 3 stars
  if (idx <= 14) return 4;      // Gold (7-10) & Platinum (11-14) = 4 stars
  if (idx <= 18) return 5;      // Diamond (15-18) = 5 stars
  return 999;                    // Heroic / Grandmaster (19+) = continuous stars
}

/**
 * Returns the maximum protection points needed to activate shield.
 */
function getMaxProtectPoints(rank) {
  const idx = toCSRankId(rank);
  if (idx <= 6) return 100;     // Bronze & Silver
  if (idx <= 10) return 150;    // Gold
  if (idx <= 14) return 200;    // Platinum
  if (idx <= 18) return 250;    // Diamond
  return 300;                    // Heroic / GM
}

/**
 * Returns the Heroic / Master Emblem Level (Medalha de Mestre 1..6) based on rank and stars.
 */
function getMasterLevel(rank, stars) {
  const r = toCSRankId(rank);
  const s = Math.max(0, Number(stars) || 0);
  if (r < 19) return 0; // Below Heroic
  if (s <= 5) return 1;
  if (s <= 20) return 2;
  if (s <= 50) return 3;
  if (s <= 100) return 4;
  if (s <= 200) return 5;
  return 6;
}

/**
 * Normalizes and auto-promotes an account if its stars meet or exceed
 * the threshold for the current tier. Repairs stuck or legacy states.
 */
function normalizeAccountCSRank(account) {
  if (!account) return false;

  let changed = false;
  let rank = toCSRankId(account.cs_rank || 1);
  let star = Math.max(0, Number(account.cs_star) || 0);

  // Auto-promote if stars reach threshold
  while (rank < 19) {
    const needed = getStarsToRankUp(rank);
    if (star >= needed) {
      star -= needed;
      rank++;
      changed = true;
    } else {
      break;
    }
  }

  if (account.cs_rank !== rank) {
    account.cs_rank = rank;
    changed = true;
  }
  if (account.cs_star !== star) {
    account.cs_star = star;
    changed = true;
  }
  if (account.cs_ranking_points !== star) {
    account.cs_ranking_points = star;
    changed = true;
  }

  const maxRank = Math.max(toCSRankId(account.cs_max_rank || 1), rank);
  if (account.cs_max_rank !== maxRank) {
    account.cs_max_rank = maxRank;
    changed = true;
  }

  const maxProtect = getMaxProtectPoints(rank);
  const curProtect = Math.min(maxProtect, Math.max(0, Number(account.cs_star_protect) || 0));
  if (account.cs_star_protect !== curProtect) {
    account.cs_star_protect = curProtect;
    changed = true;
  }

  return changed;
}

/**
 * Calculates complete CS Ranked progression for a finished match.
 */
function calculateCSMatchProgression({
  rank = 1,
  star = 0,
  protectPoints = 0,
  win = false,
  kills = 0,
  damage = 0,
  mvp = false,
  streak = 0
}) {
  const rankBefore = toCSRankId(rank);
  const idxBefore = fromCSRankId(rankBefore);
  const starBefore = Math.max(0, Number(star) || 0);
  const protectBefore = Math.max(0, Number(protectPoints) || 0);
  const maxProtect = getMaxProtectPoints(rankBefore);

  // Calculate protection points earned this match
  const baseProtect = win ? 25 : 15;
  const killProtect = Math.min(25, (kills | 0) * 5);
  const damageProtect = Math.min(20, Math.floor((damage | 0) / 400) * 5);
  const mvpProtect = mvp ? 10 : 0;
  const earnedProtect = baseProtect + killProtect + damageProtect + mvpProtect;

  let rankAfter = rankBefore;
  let starAfter = starBefore;
  let protectAfter = protectBefore;
  let isProtectUsed = false;
  let isRankUp = false;
  let isRankDown = false;
  let rankingPointsDelta = 0;
  let rankingPointsBefore = starBefore;
  let rankingPointsAfter = starBefore;

  if (win) {
    // VICTORY
    protectAfter = Math.min(maxProtect, protectBefore + earnedProtect);
    isProtectUsed = false;
    rankingPointsDelta = 1;

    const rawStarAfter = starBefore + 1;
    const starsNeeded = getStarsToRankUp(rankBefore);

    if (idxBefore < 19 && rawStarAfter >= starsNeeded) {
      // Rank Up to next tier
      isRankUp = true;
      const nextIdx = Math.min(19, idxBefore + 1);
      rankAfter = toCSRankId(nextIdx);
      // Overflow stars carry over to new tier
      starAfter = Math.max(0, rawStarAfter - starsNeeded);
      // Animate filling the final star to trigger the Rank_Up animation
      rankingPointsBefore = Math.min(starBefore, starsNeeded - 1);
      rankingPointsAfter = starsNeeded;
    } else {
      rankAfter = rankBefore;
      starAfter = rawStarAfter;
      rankingPointsBefore = starBefore;
      rankingPointsAfter = starAfter;
    }
  } else {
    // DEFEAT
    if (protectBefore >= maxProtect) {
      // Shield Active! Consumes shield to prevent star loss.
      isProtectUsed = true;
      protectAfter = 0;
      starAfter = starBefore;
      rankAfter = rankBefore;
      rankingPointsDelta = 0;
      rankingPointsBefore = starBefore;
      rankingPointsAfter = starBefore;
    } else {
      // Normal Star Loss
      isProtectUsed = false;
      protectAfter = Math.min(maxProtect, protectBefore + earnedProtect);

      if (starBefore > 0) {
        starAfter = starBefore - 1;
        rankAfter = rankBefore;
        rankingPointsDelta = -1;
        rankingPointsBefore = starBefore;
        rankingPointsAfter = starAfter;
      } else if (idxBefore > 1) {
        // Derank to previous tier
        isRankDown = true;
        const prevIdx = idxBefore - 1;
        rankAfter = toCSRankId(prevIdx);
        const prevTierStars = getStarsToRankUp(rankAfter);
        starAfter = Math.max(0, prevTierStars - 1);
        rankingPointsDelta = -1;
        rankingPointsBefore = 0;
        rankingPointsAfter = 0;
      } else {
        // Bronze I with 0 stars cannot drop further
        rankAfter = 1;
        starAfter = 0;
        rankingPointsDelta = 0;
        rankingPointsBefore = 0;
        rankingPointsAfter = 0;
      }
    }
  }

  const preHeroicCount = getMasterLevel(rankBefore, starBefore);
  const afterHeroicCount = getMasterLevel(rankAfter, starAfter);

  return {
    rankBefore,
    rankAfter,
    starBefore,
    starAfter,
    protectBefore,
    protectAfter,
    earnedProtect,
    maxProtect,
    isProtectUsed,
    isRankUp,
    isRankDown,
    isStreakBonus: win && (streak >= 2),
    rankingPointsDelta,
    rankingPointsBefore,
    rankingPointsAfter,
    preHeroicCount,
    afterHeroicCount,
    tierNameBefore: CS_TIER_NAMES[rankBefore] || `Rank ${rankBefore}`,
    tierNameAfter: CS_TIER_NAMES[rankAfter] || `Rank ${rankAfter}`
  };
}

function totalStarsToRank(totalStars) {
  let rank = 1;
  let remaining = Math.max(0, Number(totalStars) || 0);
  while (rank < 19) {
    const needed = getStarsToRankUp(rank);
    if (remaining >= needed) {
      remaining -= needed;
      rank++;
    } else {
      break;
    }
  }
  return rank;
}

function starsToFlatRank(totalStars) {
  return Math.min(totalStarsToRank(totalStars), 19);
}

function totalStarsToStarInRank(totalStars) {
  const rank = totalStarsToRank(totalStars);
  let totalForRank = 0;
  for (let r = 1; r < rank; r++) {
    totalForRank += getStarsToRankUp(r);
  }
  return Math.max(0, (Number(totalStars) || 0) - totalForRank);
}



// BO-RATING ladder (custom server mode), deliberately separate from standard CS.
// Standard Free Fire CS ranks above remain 1..21; this ladder uses IDs 5..25.
const BO_RANK_MIN = 5;
const BO_RANK_MAX = 25;
const BO_STARS_PER_RANK = 5;

function normalizeBORank(rank, fallback = BO_RANK_MIN) {
  const value = Number(rank);
  return Math.max(BO_RANK_MIN, Math.min(BO_RANK_MAX,
    Number.isFinite(value) && value > 0 ? Math.trunc(value) : fallback));
}

function normalizeBOStars(star) {
  const value = Number(star);
  return Math.max(0, Math.min(BO_STARS_PER_RANK - 1,
    Number.isFinite(value) ? Math.trunc(value) : 0));
}

function boRankingPoints(rank, star) {
  return (normalizeBORank(rank) - BO_RANK_MIN) * BO_STARS_PER_RANK + normalizeBOStars(star);
}

function advanceBORank(rank, star, win) {
  let nextRank = normalizeBORank(rank);
  let nextStar = normalizeBOStars(star);
  if (win) {
    if (nextRank < BO_RANK_MAX) {
      nextStar += 1;
      if (nextStar >= BO_STARS_PER_RANK) {
        nextRank += 1;
        nextStar = 0;
      }
    } else {
      nextStar = Math.min(BO_STARS_PER_RANK - 1, nextStar + 1);
    }
  }
  return {
    rank: nextRank,
    star: nextStar,
    ranking_points: boRankingPoints(nextRank, nextStar),
    promoted: nextRank > normalizeBORank(rank)
  };
}

module.exports = {
  CS_TIER_NAMES,
  toCSRankId,
  fromCSRankId,
  getStarsToRankUp,
  getMaxProtectPoints,
  getMasterLevel,
  normalizeAccountCSRank,
  calculateCSMatchProgression,
  totalStarsToRank,
  totalStarsToStarInRank,
  starsToFlatRank,
  BO_RANK_MIN,
  BO_RANK_MAX,
  BO_STARS_PER_RANK,
  normalizeBORank,
  normalizeBOStars,
  boRankingPoints,
  advanceBORank
};
