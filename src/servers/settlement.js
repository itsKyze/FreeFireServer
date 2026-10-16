'use strict';

// Settlement worker — consumes the durable `match.result` Stream the Go match server
// publishes at match end and persists each player's result to Postgres. This is the
// path (Phase 3) that stops match rewards/stats from evaporating: the Go server has no
// DB, so it emits results on the bus and this worker records + credits them,
// idempotently — at-least-once Stream delivery can't double-credit (see the ledger PK).
// Requires DATABASE_URL (it writes the match_results ledger and credits accounts).
const config = require('../../config/default');
const logger = require('../logger');
const { Bus } = require('../bus');
const { getRepo } = require('../db/repo');
const { EProtocol, EStats } = require('../tcp/protocol');
const { buildStatsRes } = require('../tcp/matchstats');
const { isEligibleMatch } = require('../ep/missions');

const GROUP = 'settlement';
const MODE_TTL_SECONDS = 7200;

async function getMatchMode(bus, matchId) {
  try {
    const raw = await bus.getKey(`match:${matchId}:mode`);
    if (!raw) return null;
    const mode = JSON.parse(raw);
    return {
      game_mode: Number(mode.game_mode || 0),
      match_mode: Number(mode.match_mode || 0),
      map_id: Number(mode.map_id || 0)
    };
  } catch (e) {
    logger.warn(`[settlement] mode lookup match=${matchId}: ${e.message}`);
    return null;
  }
}

function isBORating(mode) {
  return !!mode && Number(mode.game_mode) === 15 && Number(mode.match_mode) === 6;
}


async function handleMatchResult(env, repo, bus) {
  const mr = Bus.payload(env, 'MatchResult');
  if (!mr.match_id || !Array.isArray(mr.players)) {
    logger.warn('[settlement] match.result missing match_id/players — dropping');
    return;
  }
  let mode = await getMatchMode(bus, mr.match_id);
  // Backstop for matches created before the Redis mode key was introduced:
  // ranked Go matches now put +1 in PlayerResult.rank_points on a BO-RATING win.
  // Ordinary CS currently sends 0, so this fallback does not alter casual CS.
  if (!mode && mr.players.some((p) => Number(p.rank_points || 0) === 1)) {
    mode = { game_mode: 15, match_mode: 6, map_id: 1 };
    logger.warn(`[settlement] match=${mr.match_id}: using ranked-BO result marker fallback`);
  }
  let credited = 0;
  let boRanked = 0;
  for (const pr of mr.players) {
    if (!pr.account_id) continue;
    const r = await repo.settleMatchResult(mr.match_id, pr, mode);
    if (r.credited) credited++;

    // Refresh the gateway's in-memory player snapshot immediately after an eligible
    // CS result so EP mission progress/badges are visible without a relog.
    if (r.fresh && isEligibleMatch(mode)) {
      try {
        await bus.publishPS('player.updated', 'PlayerUpdated', { account_id: Number(pr.account_id) });
      } catch (_) {}
    }

    if (isBORating(mode)) {
      const rr = await repo.settleBORanking(mr.match_id, pr);
      if (rr.fresh && rr.updated) {
        boRanked++;
        if (Number(rr.diamond_reward || 0) > 0) {
          logger.info(`[settlement] BO rank-up reward uid=${pr.account_id} rank=${rr.rank_before}->${rr.rank_after} diamonds=+${rr.diamond_reward} total=${rr.gems_after}`);
        }
        try {
          await bus.publishPS('player.updated', 'PlayerUpdated', {
            account_id: Number(pr.account_id)
          });
        } catch (_) {}
      }
    }
  }
  if (!mode) logger.warn(`[settlement] match=${mr.match_id}: mode metadata missing; BO-RATING settlement skipped`);
  logger.info(`[settlement] match=${mr.match_id} players=${mr.players.length} credited=${credited} bo_ranked=${boRanked}`);
  // Post-match lobby scoreboard: push MATCHSTATS_NTF to each ONLINE player with their
  // rewards (MatchIncome) + the full scoreboard (MatchStats.teammates). Best-effort —
  // the settled ledger is the source of truth; this is just the UI push.
  try { await pushMatchStats(mr, repo, bus); } catch (e) { logger.warn(`[settlement] match-stats push: ${e.message}`); }
}

// Push the post-match result UI to each connected player (protocol STATS /
// MATCHSTATS_NTF) via the gw.push relay, built from the same settled data.
async function pushMatchStats(mr, repo, bus) {
  const accts = {};
  await Promise.all(mr.players.map(async (pr) => {
    const acc = await repo.getById(pr.account_id).catch(() => null);
    if (acc && acc.clan_id && repo.getClanById) {
      try {
        const clan = await repo.getClanById(Number(acc.clan_id));
        if (clan) { acc.clan = { id: Number(clan.clan_id), name: String(clan.name || '') }; acc.clan_name = String(clan.name || ''); }
      } catch (err) { logger.warn(`[settlement] clan lookup uid=${pr.account_id}: ${err.message}`); }
    }
    accts[pr.account_id] = acc;
  }));
  let pushed = 0;
  for (const pr of mr.players) {
    if (!(await bus.getNode(pr.account_id))) continue; // offline -> nothing to show
    const content = buildStatsRes(pr, mr.players, accts, mr.match_id, await getMatchMode(bus, mr.match_id));
    if (!content) continue;
    await bus.publishPS('gw.push', 'GatewayPush', {
      target_account_id: pr.account_id,
      protocol: EProtocol.STATS,
      cmd: EStats.MATCHSTATS_NTF,
      content
    });
    pushed++;
  }
  if (pushed) logger.info(`[settlement] pushed match-stats to ${pushed} online player(s) for match=${mr.match_id}`);
}

async function main() {
  if (!config.postgres.url) {
    logger.error('[settlement] DATABASE_URL is required — settlement writes the Postgres ledger. Exiting.');
    process.exit(1);
  }
  const repo = getRepo();
  const bus = new Bus({ url: config.redis.url, source: 'settlement', node: config.nodeId });
  const consumer = config.nodeId;
  // A handler throw (e.g. a DB blip) leaves the message PENDING for redelivery — safe
  // because settleMatchResult is idempotent on (match_id, account_id).
  bus.subscribeStream('match.result', GROUP, consumer, (env) => handleMatchResult(env, repo, bus));
  logger.info(`[settlement] up — consuming stream:match.result as ${GROUP}/${consumer}`);

  const shutdown = async (sig) => {
    logger.info(`[settlement] ${sig} — shutting down`);
    try { await bus.close(); } catch (_) { /* ignore */ }
    try { if (repo.close) await repo.close(); } catch (_) { /* ignore */ }
    process.exit(0);
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((err) => { logger.error(`[settlement] fatal: ${err.message}`); process.exit(1); });
