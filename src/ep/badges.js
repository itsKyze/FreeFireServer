'use strict';

// EP history: 47 is the previous pass; 44 is the new/current pass.
const LEGACY_BADGE_ID = 1001000047;
const CURRENT_BADGE_ID = 1001000044;
const CURRENT_EP_EVENT_ID = 44;
const LEGACY_EP_EVENT_ID = 47;

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

/**
 * One-time migration to the new EP 44.
 * Existing badge count is preserved as legacy 47; the new 44 counter starts at 0.
 * All subsequent purchases/mission rewards affect only the new counter.
 */
function ensureCurrentBadge(account) {
  if (!account || typeof account !== 'object') {
    return { legacyCount: 0, currentCount: 0, changed: false };
  }

  let changed = false;
  const oldCount = num(account.ep_badge_count);

  // Preserve the pre-migration count exactly once. If an earlier 48 build
  // already created ep_legacy_badge_count, keep that value.
  if (account.ep_legacy_badge_count == null) {
    account.ep_legacy_badge_count = oldCount;
    changed = true;
  }

  // The new pass must start from zero for every account. This marker is
  // deliberately separate from the old v48 markers, so the broken 48 build
  // cannot make the duplicated count look like the new pass's progress.
  if (account.ep_migrated_to_ep44 !== true) {
    account.ep_current_badge_count = 0;
    account.ep_badge_count = 0;
    account.ep_badge_id = CURRENT_BADGE_ID;
    account.ep_event_id = CURRENT_EP_EVENT_ID;
    account.ep_migrated_to_ep44 = true;
    changed = true;
  } else {
    const current = num(account.ep_current_badge_count);
    if (num(account.ep_badge_count) !== current) {
      account.ep_badge_count = current;
      changed = true;
    }
    if (num(account.ep_badge_id) !== CURRENT_BADGE_ID) {
      account.ep_badge_id = CURRENT_BADGE_ID;
      changed = true;
    }
    if (num(account.ep_event_id) !== CURRENT_EP_EVENT_ID) {
      account.ep_event_id = CURRENT_EP_EVENT_ID;
      changed = true;
    }
  }

  return {
    legacyCount: num(account.ep_legacy_badge_count),
    currentCount: num(account.ep_current_badge_count),
    changed
  };
}

function addCurrentBadges(account, count) {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  const s = ensureCurrentBadge(account);
  const total = s.currentCount + n;
  account.ep_current_badge_count = total;
  account.ep_badge_count = total;
  account.ep_badge_id = CURRENT_BADGE_ID;
  account.ep_event_id = CURRENT_EP_EVENT_ID;
  account.ep_migrated_to_ep44 = true;
  return total;
}

module.exports = {
  LEGACY_BADGE_ID,
  CURRENT_BADGE_ID,
  CURRENT_EP_EVENT_ID,
  LEGACY_EP_EVENT_ID,
  ensureCurrentBadge,
  addCurrentBadges
};
