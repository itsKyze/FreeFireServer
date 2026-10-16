'use strict';

const { requireAccount } = require('./_shared');
const { ensureCurrentBadge, LEGACY_BADGE_ID, CURRENT_BADGE_ID } = require('../ep/badges');

function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const { legacyCount, currentCount, changed } = ensureCurrentBadge(account);
  if (changed && ctx && typeof ctx.savePlayer === 'function') ctx.savePlayer();

  return {
    ep_archives_info: [
      // Previous pass: preserve the player's old accumulated medal count.
      { E: LEGACY_BADGE_ID, O: true, B: legacyCount },
      // Current pass: always EP 44, with the current counter only.
      { E: CURRENT_BADGE_ID, O: !!account.elite_pass, B: currentCount }
    ]
  };
}

module.exports = {
  endpoint: 'GetEPArchivesInfo',
  reqType: null,
  resType: 'CSGetEPArchivesInfoRes',
  handler
};
