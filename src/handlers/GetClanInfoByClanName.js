'use strict';
const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');
const { toInfo, fromRepoRow } = require('./_clan');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const wanted = String(reqObj && (reqObj.clan_name || reqObj.name) || '').trim();
  const wantedLower = wanted.toLowerCase();
  const repo = getRepo();

  // The clans table is canonical. Search it directly so this endpoint does not
  // depend on which account happens to contain the clan in JSON state.
  try {
    if (repo.pool && wantedLower) {
      const { rows } = await repo.pool.query(
        `SELECT c.clan_id, c.name, c.owner_id, c.created_at, c.meta,
                COUNT(cm.account_id)::int AS member_num
           FROM clans c
           LEFT JOIN clan_members cm ON cm.clan_id = c.clan_id
          WHERE LOWER(COALESCE(c.name,'')) = LOWER($1)
          GROUP BY c.clan_id,c.name,c.owner_id,c.created_at,c.meta
          LIMIT 1`,
        [wanted]
      );
      if (rows[0]) return fromRepoRow(rows[0]);
    }
  } catch (e) {
    ctx.logger.warn(`[GetClanInfoByClanName] relational lookup failed: ${e.message}`);
  }

  const own = toInfo(account);
  if (own && (!wantedLower || own.clan_name.toLowerCase() === wantedLower || own.clan_name.toLowerCase().includes(wantedLower))) return own;
  return {};
}

module.exports = { endpoint: 'GetClanInfoByClanName', reqType: 'CSClanNameReq', resType: 'ClanInfo', handler };
