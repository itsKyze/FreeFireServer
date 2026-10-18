'use strict';
const { requireAccount, nowSecs } = require('./_shared');
const { getRepo } = require('../db/repo');
const { fromRepoRow } = require('./_clan');

async function handler(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  const name = String(req && req.clan_name || '').trim();
  if (!name) { ctx.ret = 1; return {}; }
  if (Number(account.clan_id || 0)) { ctx.ret = 2; return { clan_id: Number(account.clan_id) }; }
  const repo = getRepo();
  if (!repo.createClan || !repo.addClanMember) { ctx.ret = 3; return {}; }
  try {
    const row = await repo.createClan({
      name,
      ownerId: Number(account.uid),
      createdAt: nowSecs(),
      meta: {
        clan_level: 1, capacity: 40, region: String(account.region || process.env.SERVER_REGION || 'ME'),
        announcement: String(req.announcement || ''), slogan: String(req.slogan || ''),
        entry_type: Number(req.entry_type ?? 0), area_id: Number(req.area_id || 0),
        play_style: Number(req.play_style || 0), entry_level: Number(req.entry_level || 0),
        entry_rank: Number(req.entry_rank || 0), entry_cs_rank: Number(req.entry_cs_rank || 0),
        clan_badge_id: Number(req.clan_badge_id || 0)
      }
    });
    if (!row) { ctx.ret = 4; return {}; }
    await repo.addClanMember(row.clan_id, account.uid, 1, nowSecs());
    account.clan_id = Number(row.clan_id);
    account.member_type = 1;
    account.clan_name = String(row.name || name);
    account.clan = { id: Number(row.clan_id), name: account.clan_name, captain_id: Number(account.uid), level: 1, capacity: 40, members: [{ account_id: Number(account.uid), member_type: 1, join_at: nowSecs() }] };
    ctx.savePlayer();
    return { clan_id: Number(row.clan_id), clan_channel_secret: '' };
  } catch (e) {
    ctx.logger.warn(`[CreateClan] ${e.message}`); ctx.ret = 5; return {};
  }
}
module.exports = { endpoint:'CreateClan', reqType:'CSCreateClanReq', resType:'CSClanIDRes', handler };
