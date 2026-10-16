/**
 * LoginGetDesc  (CSLoginDescReq -> LoginDescRes)  [public, LoginGet* handshake]
 *
 * Returns the login-description blob the client needs to finish loading into the
 * lobby (adverts, switches, activity/gacha/ranking/store configs, ...).
 *
 * Previously this shipped the pre-serialized protocol/LoginDescRes.bin verbatim
 * (~130 KB, generated from original_to_read/gen_logindescres.py). That gave no
 * control over events. It now returns an editable plain object from
 * _loginDescData.js — trimmed to one representative entry per repeated field —
 * and lets the router encode it against LoginDescRes. Add/remove entries in the
 * data module to control adverts, activities, gacha banners, store tabs, etc.
 */

'use strict';

const loginDesc = require('./_loginDescData');
const { characterSkillBase } = require('./_shared');

function handler(reqObj, ctx) {
  const out = { ...loginDesc };
  const account = ctx && ctx.account;
  const profiles = account && account.profile && Array.isArray(account.profile.profiles)
    ? account.profile.profiles
    : [];
  const source = profiles.length
    ? profiles
    : [
        102000005,101000005,102000006,101000006,102000007,101000007,
        102000008,101000008,102000009,101000009,102000010,101000010,
        102000011,101000011,102000012,101000012,102000013,101000013,
        102000014,101000014,102000015,101000015,102000016,101000016,
        102000017,101000017,102000018,101000018,102000019,101000019,
        102000020,101000020,102000021,101000021,102000022,101000022,
        102000023,101000023,102000024,102000025,102000026,102000027,
        102000028,102000029,102000030,102000031,102000032,102000033,102000034
      ];

  const infos = [];
  for (const entry of source) {
    const avatarId = typeof entry === 'number' ? entry : Number(entry && entry.avatar_id || 0);
    if (!avatarId || characterSkillBase(avatarId) == null) continue;
    for (let level = 1; level <= 6; level += 1) {
      infos.push({ avatar_id: avatarId, level, debris_count: 0, coins: 0, gems: 0 });
    }
  }
  out.profile_res = { infos };
  ctx.logger.info(`[login] LoginGetDesc -> LoginDescRes profiles=${infos.length}`);
  return out;
}

module.exports = {
  endpoint: 'LoginGetDesc',
  reqType: 'CSLoginDescReq',
  resType: 'LoginDescRes',
  handler
};
