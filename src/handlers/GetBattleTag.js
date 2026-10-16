'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

// 1.69.1 contains ten Battle Style tags. battle_tag_counts is the unlock/progress
// vector; show_tag_ids is only the currently displayed/selected subset.
const ALL_BATTLE_TAG_IDS = Object.freeze([
  1101, 1102, 1103, 1104, 1105,
  1106, 1107, 1108, 1109, 1110
]);

function cleanIds(value) {
  return Array.isArray(value)
    ? value.map(Number).filter((v) => Number.isSafeInteger(v) && v > 0)
    : [];
}

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const requestedId = Number(reqObj && reqObj.account_id || 0);
  const selfId = Number(account.uid || account.account_id || 0);

  let target = account;
  if (requestedId > 0 && requestedId !== selfId) {
    target = await getRepo().getById(requestedId);
    if (!target) {
      ctx.logger.warn(`[GetBattleTag] target uid=${requestedId} not found`);
      return { battle_tag_counts: [], show_tag_ids: [] };
    }
  }

  const social = target.social && typeof target.social === 'object' ? target.social : {};
  const selected = cleanIds(social.battle_tag || target.battle_tags);

  // Every tag is unlocked. Use 9999 as the completed/unlocked progress value so
  // none of the ten styles disappears from the client. This is deliberately
  // independent of the selected/displayed tags.
  const battle_tag_counts = ALL_BATTLE_TAG_IDS.map((tag_id) => ({
    tag_id,
    count: 9999
  }));

  // Preserve the player's actual selection if present. For a fresh account use
  // the first style as the safe default; all ten remain selectable because all
  // ten IDs are present in battle_tag_counts.
  const show_tag_ids = selected.length
    ? selected.filter((id, i, a) => a.indexOf(id) === i && ALL_BATTLE_TAG_IDS.includes(id)).slice(0, 2)
    : [1101];

  // Persist the unlock vector for self so subsequent profile/social endpoints
  // cannot fall back to a partial vector and make styles disappear.
  if (target === account) {
    const nextSocial = { ...social };
    nextSocial.battle_tag_count = ALL_BATTLE_TAG_IDS.map(() => 9999);
    if (!Array.isArray(nextSocial.battle_tag) || !nextSocial.battle_tag.length) {
      nextSocial.battle_tag = show_tag_ids.slice();
    }
    account.social = nextSocial;
    if (typeof ctx.savePlayer === 'function') ctx.savePlayer();
  }

  ctx.logger.info(
    `[GetBattleTag] uid=${target.uid || target.account_id} unlocked=${battle_tag_counts.length} selected=${show_tag_ids.join(',')}`
  );

  return { battle_tag_counts, show_tag_ids };
}

module.exports = {
  endpoint: 'GetBattleTag',
  reqType: 'AccountIDReq',
  resType: 'CSGetBattleTagRes',
  handler
};
