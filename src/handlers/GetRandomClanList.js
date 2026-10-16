'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');
const { fromRepoRow } = require('./_clan');

/**
 * 1.69.1: CSRandomClanListReq -> CSClanInfoBundleRes
 *
 * The old implementation returned TEST_* fixture clans.  The client expects
 * real ClanInfo objects from the relational clan store, so load the current
 * clans from PostgreSQL and encode them through the normal proto router.
 */
async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return { infos: [] };

  const repo = getRepo();
  try {
    let rows = [];

    if (typeof repo.getAllClans === 'function') {
      rows = await repo.getAllClans(20);
    } else if (repo.pool && typeof repo.pool.query === 'function') {
      const result = await repo.pool.query(
        `SELECT c.clan_id, c.name, c.owner_id, c.created_at, c.meta,
                COUNT(cm.account_id)::int AS member_num
           FROM clans c
           LEFT JOIN clan_members cm ON cm.clan_id = c.clan_id
          GROUP BY c.clan_id, c.name, c.owner_id, c.created_at, c.meta
          ORDER BY c.clan_id DESC
          LIMIT 20`
      );
      rows = result.rows || [];
    }

    const infos = rows.map(fromRepoRow).filter(Boolean);
    ctx.logger.info(
      `[GetRandomClanList] uid=${Number(account.uid || account.account_id || 0)} -> ${infos.length} clans`
    );
    return { infos };
  } catch (e) {
    ctx.logger.warn(`[GetRandomClanList] ${e.message}`);
    return { infos: [] };
  }
}

module.exports = {
  endpoint: 'GetRandomClanList',
  reqType: 'CSRandomClanListReq',
  resType: 'CSClanInfoBundleRes',
  handler
};
