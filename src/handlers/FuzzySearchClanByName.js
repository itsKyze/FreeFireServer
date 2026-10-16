'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');
const { fromRepoRow } = require('./_clan');

/** CSClanNameReq -> CSClanInfoBundleRes */
async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return { infos: [] };

  const q = String(req && (req.clan_name || req.name || '')).trim();
  if (!q) return { infos: [] };

  const repo = getRepo();

  try {
    let rows = [];

    if (typeof repo.searchClansByName === 'function') {
      rows = await repo.searchClansByName(q, 20);
    } else if (repo.pool && typeof repo.pool.query === 'function') {
      const result = await repo.pool.query(
        `SELECT c.clan_id, c.name, c.owner_id, c.created_at, c.meta,
                COUNT(cm.account_id)::int AS member_num
           FROM clans c
           LEFT JOIN clan_members cm ON cm.clan_id = c.clan_id
          WHERE c.name ILIKE $1
          GROUP BY c.clan_id, c.name, c.owner_id, c.created_at, c.meta
          ORDER BY c.clan_id DESC
          LIMIT 20`,
        [`%${q}%`]
      );
      rows = result.rows || [];
    }

    const infos = rows.map(fromRepoRow).filter(Boolean);
    ctx.logger.info(
      `[FuzzySearchClanByName] uid=${Number(account.uid || account.account_id || 0)} q=${JSON.stringify(q)} -> ${infos.length} clans`
    );
    return { infos };
  } catch (e) {
    ctx.logger.warn(`[FuzzySearchClanByName] ${e.message}`);
    return { infos: [] };
  }
}

module.exports = {
  endpoint: 'FuzzySearchClanByName',
  reqType: 'CSClanNameReq',
  resType: 'CSClanInfoBundleRes',
  handler
};
