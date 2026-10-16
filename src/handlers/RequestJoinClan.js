'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function entryMode(meta = {}, clan = {}) {
  // Older clan records have used both entry_type and clan_entry_type.
  const raw = meta.entry_type ?? meta.clan_entry_type ?? clan.entry_type ?? 0;
  if (typeof raw === 'string') {
    const s = raw.trim().toLowerCase();
    if (['auto', 'automatic', 'авто', '0'].includes(s)) return 0;
    if (['approval', 'confirm', 'confirmation', 'подтверждение', '1'].includes(s)) return 1;
  }
  return num(raw, 0) === 0 ? 0 : 1;
}

async function countMembers(repo, clanId, clan) {
  if (typeof repo.countClanMembers === 'function') {
    return num(await repo.countClanMembers(clanId), num(clan.member_num));
  }
  if (repo.pool && typeof repo.pool.query === 'function') {
    const result = await repo.pool.query(
      'SELECT COUNT(*)::int AS count FROM clan_members WHERE clan_id = $1',
      [clanId]
    );
    return num(result.rows?.[0]?.count, 0);
  }
  return num(clan.member_num, 0);
}

/**
 * CSJoinClanReq (cmd 0x48).
 * entry_type=0: join immediately.
 * entry_type!=0: create a join application; do not set accounts.clan_id.
 *
 * The protocol map for this command is Empty. Keep the wire response Empty;
 * returning CSClanIDRes here would cause a protobuf type mismatch on 1.69/1.70.
 */
async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const uid = num(account.uid || account.account_id);
  const clanId = num(req?.clan_id);
  if (!uid || !clanId) { ctx.ret = 2; return {}; }

  // Check the relational column first; it is authoritative in PostgreSQL.
  if (num(account.clan_id || account.clan?.id) !== 0) {
    ctx.ret = 2;
    return {};
  }

  const repo = getRepo();
  try {
    const clan = await repo.getClanById(clanId);
    if (!clan) { ctx.ret = 2; return {}; }

    const meta = clan.meta && typeof clan.meta === 'object' ? clan.meta : {};
    const capacity = Math.max(1, num(meta.capacity, 40));
    const memberCount = await countMembers(repo, clanId, clan);
    if (memberCount >= capacity) { ctx.ret = 3; return {}; }

    const mode = entryMode(meta, clan);

    if (mode === 0) {
      if (typeof repo.addClanMember !== 'function') {
        ctx.ret = 4;
        return {};
      }

      // Persist membership in both relational tables before mutating the
      // in-memory session, so the router's subsequent account save agrees.
      const joined = await repo.addClanMember(clanId, uid, 0);
      if (joined === false) { ctx.ret = 4; return {}; }
      if (typeof repo.removeClanApplication === 'function') {
        await repo.removeClanApplication(clanId, uid);
      }

      const name = String(clan.name || '');
      const level = Math.max(1, num(meta.clan_level ?? meta.level, 1));
      account.clan_id = clanId;
      account.member_type = 0;
      account.clan_name = name;
      account.clan = {
        ...(account.clan && typeof account.clan === 'object' ? account.clan : {}),
        id: clanId,
        name,
        captain_id: num(clan.owner_id),
        level,
        capacity,
        entry_type: mode,
        members: []
      };
      account.clan_join_at = Math.floor(Date.now() / 1000);
      ctx.savePlayer();

      ctx.logger.info(`[RequestJoinClan] uid=${uid} clan=${clanId} mode=AUTO joined=${memberCount + 1}/${capacity}`);
      return {};
    }

    if (typeof repo.addClanApplication !== 'function') {
      ctx.ret = 4;
      return {};
    }
    await repo.addClanApplication(clanId, uid);
    ctx.logger.info(`[RequestJoinClan] uid=${uid} clan=${clanId} mode=APPROVAL application=created members=${memberCount}/${capacity}`);
    return {};
  } catch (e) {
    ctx.logger.warn(`[RequestJoinClan] uid=${uid} clan=${clanId} failed: ${e.stack || e.message}`);
    ctx.ret = 4;
    return {};
  }
}

module.exports = {
  endpoint: 'RequestJoinClan',
  reqType: 'CSJoinClanReq',
  resType: 'Empty',
  handler
};
