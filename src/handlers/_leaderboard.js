'use strict';

const { getRepo } = require('../db/repo');
const { requireAccount, buildAccountInfoBasic } = require('./_shared');

function n(v, d = 0) {
  const x = Number(v);
  return Number.isFinite(x) ? x : d;
}

function makeScoreColumn(mainType) {
  switch (Number(mainType)) {
    case 1: return 'ranking_points';
    case 2: return 'kills';
    case 3: return 'wins';
    case 4: return 'kills';
    case 5: return 'wins';
    case 6: return 'ep_badges';
    case 11: return 'cs_kills';
    case 12: return 'cs_wins';
    case 13: return 'cs_points';
    case 14: return 'ranking_points';
    default: return 'ep_badges';
  }
}

async function queryRows(req, ctx) {
  const repo = getRepo();
  if (!repo || !repo.pool || typeof repo.pool.query !== 'function') return [];

  const mainType = n(req && req.main_type, 6);
  const scoreColumn = makeScoreColumn(mainType);
  const region = String(req && (req.lock_region || req.region) || '').trim();
  const pageIndex = Math.max(0, n(req && req.page_index, 0));
  const pageSize = Math.min(100, Math.max(1, n(req && req.page_size, 100)));
  const offset = pageIndex * pageSize;

  // All persistent match statistics come from match_results. EP badges remain
  // in accounts.state. We calculate every leaderboard score in SQL so sorting is
  // real descending order instead of the old fixed/empty board.
  let where = '';
  const args = [];
  if (region && region.toUpperCase() !== 'WORLD' && region.toUpperCase() !== 'GLOBAL') {
    args.push(region);
    const defReg = process.env.SERVER_REGION || 'ME';
    where = `WHERE COALESCE(NULLIF(a.region, ''), '${defReg}') = $${args.length}`;
  }

  const scoreExpr = {
    ep_badges: `COALESCE(NULLIF(a.state->>'ep_current_badge_count','')::bigint, 0)`,
    ranking_points: `COALESCE(NULLIF(a.state->>'ranking_points','')::bigint, 0)`,
    kills: `COALESCE(SUM(m.kills), 0)`,
    wins: `COALESCE(SUM(CASE WHEN m.win THEN 1 ELSE 0 END), 0)`,
    cs_kills: `COALESCE(SUM(m.kills), 0)`,
    cs_wins: `COALESCE(SUM(CASE WHEN m.win THEN 1 ELSE 0 END), 0)`,
    cs_points: `COALESCE(SUM(m.rank_points), 0)`
  }[scoreColumn];

  args.push(pageSize, offset);
  const limitParam = `$${args.length - 1}`;
  const offsetParam = `$${args.length}`;

  const sql = `
    SELECT a.account_id, a.nickname, a.region, a.level, a.state,
           ${scoreExpr} AS score,
           COALESCE(SUM(m.kills),0)::bigint AS total_kills,
           COALESCE(SUM(CASE WHEN m.win THEN 1 ELSE 0 END),0)::bigint AS total_wins,
           COALESCE(SUM(m.deaths),0)::bigint AS total_deaths,
           COALESCE(SUM(m.rank_points),0)::bigint AS total_rank_points,
           COUNT(m.match_id)::bigint AS games_played
      FROM accounts a
      LEFT JOIN match_results m ON m.account_id = a.account_id
      ${where}
     GROUP BY a.account_id, a.nickname, a.region, a.level, a.state
     ORDER BY score DESC,
              total_wins DESC,
              total_kills DESC,
              total_rank_points DESC,
              a.account_id ASC
     LIMIT ${limitParam} OFFSET ${offsetParam}`;

  const countSql = `
    SELECT COUNT(*)::int AS total
      FROM accounts a
      ${where}`;

  const [result, count] = await Promise.all([
    repo.pool.query(sql, args),
    repo.pool.query(countSql, region && region.toUpperCase() !== 'WORLD' && region.toUpperCase() !== 'GLOBAL' ? [region] : [])
  ]);

  return { rows: result.rows, total: Number(count.rows[0] && count.rows[0].total || 0) };
}

function rowToItem(row, pos) {
  const account = row.state && typeof row.state === 'object' ? { ...row.state } : {};
  account.uid = Number(row.account_id);
  account.account_id = Number(row.account_id);
  account.nickname = row.nickname || account.nickname || '';
  account.region = row.region || account.region || process.env.SERVER_REGION || 'ME';
  account.level = Number(row.level || account.level || 1);

  const stat = {
    account_id: Number(row.account_id),
    games_played: Number(row.games_played || 0),
    wins: Number(row.total_wins || 0),
    kills: Number(row.total_kills || 0),
    detailed_stats: {
      deaths: Number(row.total_deaths || 0),
      highest_kills: Number(row.total_kills || 0) > 0 ? Number(row.total_kills || 0) : 0
    }
  };

  return {
    account_id: Number(row.account_id),
    score: Number(row.score || 0),
    pos,
    account_profile: {
      basic_info: buildAccountInfoBasic(account),
      stat,
      rank: Number(account.rank || 1),
      ranking_points: Number(account.ranking_points || row.total_rank_points || 0)
    }
  };
}

async function accountLeaderboard(req, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  try {
    const data = await queryRows(req || {}, ctx);
    const rows = data.rows || [];
    const pageIndex = Math.max(0, n(req && req.page_index, 0));
    const pageSize = Math.min(100, Math.max(1, n(req && req.page_size, 100)));
    const items = rows.map((r, i) => rowToItem(r, pageIndex * pageSize + i + 1));

    const selfId = Number(account.uid);
    let self = items.find((x) => Number(x.account_id) === selfId) || null;
    if (!self && req && req.get_self !== false) {
      const selfRow = await getRepo().pool.query(`
        SELECT a.account_id, a.nickname, a.region, a.level, a.state,
               COALESCE(NULLIF(a.state->>'ep_current_badge_count','')::bigint,0) AS score,
               COALESCE(SUM(m.kills),0)::bigint AS total_kills,
               COALESCE(SUM(CASE WHEN m.win THEN 1 ELSE 0 END),0)::bigint AS total_wins,
               COALESCE(SUM(m.deaths),0)::bigint AS total_deaths,
               COALESCE(SUM(m.rank_points),0)::bigint AS total_rank_points,
               COUNT(m.match_id)::bigint AS games_played
          FROM accounts a LEFT JOIN match_results m ON m.account_id=a.account_id
         WHERE a.account_id=$1
         GROUP BY a.account_id,a.nickname,a.region,a.level,a.state`, [selfId]);
      if (selfRow.rows[0]) {
        self = rowToItem(selfRow.rows[0], 0);
      }
    }

    ctx.logger.info(`[Leaderboard] uid=${selfId} type=${n(req && req.main_type, 6)} items=${items.length} total=${data.total}`);
    return { items, self: self || undefined, leaderboard_size: data.total };
  } catch (err) {
    ctx.logger.error(`[Leaderboard] ${err.message}`);
    return { items: [], leaderboard_size: 0 };
  }
}


async function clanLeaderboard(req, ctx) {
  const account = requireAccount(ctx); if (!account) return {};
  const repo = getRepo();
  if (!repo || !repo.pool) return { items: [], leaderboard_size: 0 };
  const pageIndex = Math.max(0, n(req && req.page_index, 0));
  const pageSize = Math.min(100, Math.max(1, n(req && req.page_size, 100)));
  const offset = pageIndex * pageSize;
  const mainType = n(req && req.main_type, 1001);
  const score = mainType === 1003 ? `COALESCE(NULLIF(c.meta->>'race_point','')::bigint,0)` : `COALESCE(NULLIF(c.meta->>'honor_point','')::bigint,0)`;
  const region = String(req && (req.region || req.lock_region) || '').trim();
  const args = []; let where='';
  const defReg = process.env.SERVER_REGION || 'ME';
  if (region && !['WORLD','GLOBAL'].includes(region.toUpperCase())) { args.push(region); where=`WHERE COALESCE(NULLIF(c.meta->>'region',''), '${defReg}')=$${args.length}`; }
  args.push(pageSize, offset); const lim=`$${args.length-1}`, off=`$${args.length}`;
  const sql=`SELECT c.clan_id,c.name,c.owner_id,c.created_at,c.meta,COUNT(cm.account_id)::int member_num,${score} score FROM clans c LEFT JOIN clan_members cm ON cm.clan_id=c.clan_id ${where} GROUP BY c.clan_id,c.name,c.owner_id,c.created_at,c.meta ORDER BY score DESC,c.clan_id ASC LIMIT ${lim} OFFSET ${off}`;
  const countSql=`SELECT COUNT(*)::int total FROM clans c ${where}`;
  try {
    const [q,cnt]=await Promise.all([repo.pool.query(sql,args),repo.pool.query(countSql,region && !['WORLD','GLOBAL'].includes(region.toUpperCase())?[region]:[])]);
    const {fromRepoRow}=require('./_clan');
    const items=q.rows.map((r,i)=>({clan_id:Number(r.clan_id),score:Number(r.score||0),pos:pageIndex*pageSize+i+1,clan_profile:{clan_info:fromRepoRow(r)}}));
    let self;
    const cid=Number(account.clan_id||account.clan?.id||0);
    if(cid){const sr=await repo.getClanById(cid); if(sr) self={clan_id:cid,score:Number((mainType===1003?sr.meta?.race_point:sr.meta?.honor_point)||0),pos:0,clan_profile:{clan_info:fromRepoRow(sr)}};}
    // 0x27/0x124 are polymorphic in the 1.69.1 client: clan pages expect ClanLeaderboardRes.
    const {lookup}=require('../protocol/protos'); const Type=lookup('ClanLeaderboardRes');
    if(Type){const body=Type.encode(Type.fromObject({items,self,leaderboard_size:Number(cnt.rows[0]?.total||0)})).finish();ctx.res.status(200).type('application/octet-stream').send(body);return undefined;}
  } catch(e){ctx.logger.warn(`[ClanLeaderboard] ${e.message}`)}
  return {};
}

module.exports = { accountLeaderboard, clanLeaderboard };
