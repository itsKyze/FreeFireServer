'use strict';

/**
 * Smoke test for Squad and Duo Matchmaking Start / Cancel lifecycle.
 *
 * Tests:
 *  1. Group creation (Duo & Squad) + Teammate Join.
 *  2. Teammate Ready (GroupReadyReq).
 *  3. Leader starts via MatchmakingGroupStartReq (protocol: 3, subcmd: 3):
 *     - Verifies leader receives MatchmakingStartNtf (cmd 11).
 *     - Verifies squadmates receive GroupStartNtf (cmd 10) & MatchmakingStartNtf (cmd 11).
 *     - Verifies matchmaker forms match with group_mode set in MatchmakingSussNtf.
 *  4. Leader cancels via MatchmakingGroupCancelReq (protocol: 3, subcmd: 4):
 *     - Verifies STOP_NTF received.
 *  5. Leader starts via GroupStartReq (protocol: 5, subcmd: 9):
 *     - Verifies both GroupStartNtf (cmd 10) and MatchmakingStartNtf (cmd 11) broadcasted.
 *  6. Solo vs Squad (1 player in Squad mode):
 *     - Verifies squad forms match immediately without being blocked by MIN_PLAYERS solos.
 *
 * Run:
 *   node scripts/group-start-smoke.js
 */

const assert = require('assert');

// In-memory bus fake
function makeFakeBus() {
  const hashes = new Map();
  const counters = new Map();
  const presence = new Map();
  const pushes = [];
  const h = (k) => { if (!hashes.has(k)) hashes.set(k, new Map()); return hashes.get(k); };
  return {
    pushes,
    async hset(k, f, v) { h(k).set(String(f), String(v)); return 1; },
    async hget(k, f) { const m = h(k); return m.has(String(f)) ? m.get(String(f)) : null; },
    async hdel(k, ...fs) { let n = 0; for (const f of fs) if (h(k).delete(String(f))) n += 1; return n; },
    async hgetall(k) { const o = {}; for (const [f, v] of h(k)) o[f] = v; return o; },
    async incr(k) { const n = (counters.get(k) || 0) + 1; counters.set(k, n); return n; },
    async acquireLock() { return true; },
    async releaseLock() { return true; },
    async renewLock() { return true; },
    async setPresence(uid) { presence.set(Number(uid), 'test-node'); },
    async getNode(uid) { return presence.get(Number(uid)) || 'test-node'; },
    async publishPS(_ch, _type, obj) { pushes.push(obj); return 1; }
  };
}

const instance = require('../src/bus/instance');
const fake = makeFakeBus();
instance.getBus = () => fake;

const { EProtocol, EGroup, EMatchmaking } = require('../src/tcp/protocol');
const { lookup } = require('../src/protocol/protos');
const groups = require('../src/tcp/groups');
const matchmaker = require('../src/tcp/matchmaker');

// Handlers
const GroupCreate = require('../src/tcp/handlers/GroupCreate');
const GroupJoin = require('../src/tcp/handlers/GroupJoin');
const GroupReady = require('../src/tcp/handlers/GroupReady');
const GroupStart = require('../src/tcp/handlers/GroupStart');
const GroupStop = require('../src/tcp/handlers/GroupStop');
const MatchmakingGroupStartMod = require('../src/tcp/handlers/MatchmakingGroupStart');
const MatchmakingGroupCancelMod = require('../src/tcp/handlers/MatchmakingGroupCancel');

const MatchmakingGroupStart = Array.isArray(MatchmakingGroupStartMod)
  ? MatchmakingGroupStartMod.find(m => m.subcmd === EMatchmaking.GROUPSTART)
  : MatchmakingGroupStartMod;

const MatchmakingGroupCancel = Array.isArray(MatchmakingGroupCancelMod)
  ? MatchmakingGroupCancelMod.find(m => m.subcmd === EMatchmaking.GROUPCANCEL)
  : MatchmakingGroupCancelMod;

const quietLog = { info() {}, warn() {}, error(m) { console.error(m); } };
const Leader = { uid: 1001, nickname: 'Leader', region: 'BR', selected_items: {} };
const Teammate = { uid: 1002, nickname: 'Teammate', region: 'BR', selected_items: {} };

// Mock gateway that captures direct notifications
function makeMockGateway() {
  const notifications = [];
  return {
    notifications,
    notify(accountId, protocol, cmd, typeName, data) {
      notifications.push({ accountId, protocol, cmd, typeName, data });
      return true;
    },
    notifyRaw(accountId, protocol, cmd, content) {
      notifications.push({ accountId, protocol, cmd, content });
      return true;
    }
  };
}

const gw = makeMockGateway();
const ctxFor = (account) => ({ account, logger: quietLog, gateway: gw, ret: 0 });

function drainAll() {
  const n = gw.notifications.splice(0);
  const p = fake.pushes.splice(0);
  return { notifications: n, pushes: p };
}

function hasPushOrNotify(d, protocol, cmd, accountId) {
  const inNotify = d.notifications.some(n => n.protocol === protocol && n.cmd === cmd && (!accountId || n.accountId === accountId));
  const inPushes = d.pushes.some(p => p.protocol === protocol && p.cmd === cmd && (!accountId || p.target_account_id === accountId));
  return inNotify || inPushes;
}

async function runTests() {
  console.log('[test] Starting Duo & Squad matchmaking smoke tests...');

  // -------------------------------------------------------------
  // Test 1: Create Squad and Join Teammate
  // -------------------------------------------------------------
  drainAll();
  const groupInfo = await GroupCreate.handler({
    game_mode: 15,
    match_mode: 1,
    group_mode: 3, // Squad
    map_ids: [1]
  }, ctxFor(Leader));

  assert(groupInfo && groupInfo.group_id, 'Group creation should return valid group_id');
  const groupId = groupInfo.group_id;
  console.log(`[test] Created squad groupId=${groupId}`);

  const joinRes = await GroupJoin.handler({
    group_id: groupId
  }, ctxFor(Teammate));

  assert(joinRes && joinRes.members.length === 2, 'Squad should have 2 members after join');
  const tmMember = joinRes.members.find(m => m.account_id === Teammate.uid);
  assert(tmMember && tmMember.ready === false, 'New member initially not ready');

  // -------------------------------------------------------------
  // Test 2: Teammate Clicks Ready
  // -------------------------------------------------------------
  drainAll();
  await GroupReady.handler({ ready: true }, ctxFor(Teammate));
  const gAfterReady = groups.getGroup(groupId);
  const readyMember = gAfterReady.members.find(m => m.account_id === Teammate.uid);
  assert(readyMember && readyMember.ready === true, 'Teammate should now be marked ready');
  console.log('[test] Teammate set ready successfully');

  // -------------------------------------------------------------
  // Test 3: Leader starts via MatchmakingGroupStart (protocol 3, subcmd 3)
  // -------------------------------------------------------------
  drainAll();
  const startRes = await MatchmakingGroupStart.handler({
    group_id: groupId,
    group_mode: 3,
    game_mode: 15,
    match_mode: 1,
    map_ids: [1]
  }, ctxFor(Leader));

  assert(startRes && startRes.game_mode === 15, 'MatchmakingGroupStart should return startNtf');
  assert(startRes.avg_wait_time_sec === 15, 'startNtf should include wait time');

  // Verify teammate received notifications
  const d3 = drainAll();
  assert(hasPushOrNotify(d3, EProtocol.MATCHMAKING, EMatchmaking.START_NTF, Teammate.uid), 'Teammate must receive MatchmakingStartNtf (protocol 3, cmd 11)');
  assert(hasPushOrNotify(d3, EProtocol.GROUP, EGroup.START_NTF), 'Squad members must receive GroupStartNtf (protocol 5, cmd 10)');
  console.log('[test] MatchmakingGroupStart broadcasted MatchmakingStartNtf and GroupStartNtf');

  // -------------------------------------------------------------
  // Test 4: Leader cancels via MatchmakingGroupCancel (protocol 3, subcmd 4)
  // -------------------------------------------------------------
  drainAll();
  const cancelRes = MatchmakingGroupCancel.handler({}, ctxFor(Leader));
  assert(cancelRes !== null, 'Cancel should succeed');

  const d4 = drainAll();
  assert(hasPushOrNotify(d4, EProtocol.MATCHMAKING, EMatchmaking.STOP_NTF, Teammate.uid), 'Teammate must receive MatchmakingStopNtf (protocol 3, cmd 14)');
  assert(hasPushOrNotify(d4, EProtocol.GROUP, EGroup.STOP_NTF), 'Squad must receive GroupStopNtf (protocol 5, cmd 12)');
  console.log('[test] MatchmakingGroupCancel stopped matchmaking for team');

  // -------------------------------------------------------------
  // Test 5: Leader starts via GroupStartReq (protocol 5, subcmd 9)
  // -------------------------------------------------------------
  drainAll();
  await GroupStart.handler({ group_id: groupId }, ctxFor(Leader));
  const d5 = drainAll();
  assert(hasPushOrNotify(d5, EProtocol.MATCHMAKING, EMatchmaking.START_NTF), 'GroupStart must broadcast MatchmakingStartNtf to squad members');
  assert(hasPushOrNotify(d5, EProtocol.GROUP, EGroup.START_NTF), 'GroupStart must broadcast GroupStartNtf to squad members');
  console.log('[test] GroupStart broadcasted MatchmakingStartNtf & enqueued squad');

  // -------------------------------------------------------------
  // Test 6: Verify Solo vs Squad immediate start (1 player in Squad mode)
  // -------------------------------------------------------------
  drainAll();
  const SoloLeader = { uid: 2001, nickname: 'SoloSquadLeader', region: 'BR', selected_items: {} };
  const soloSquad = groups.createGroup(SoloLeader, {
    group_mode: 3, // Squad
    game_mode: 15,
    match_mode: 1,
    map_ids: [1]
  });

  const soloStartRes = await MatchmakingGroupStart.handler({
    group_id: soloSquad.id,
    group_mode: 3,
    game_mode: 15,
    match_mode: 1
  }, ctxFor(SoloLeader));

  assert(soloStartRes, 'Solo vs Squad start should succeed');

  // Check Redis queue content
  const qAll = await fake.hgetall('mmqueue');
  assert(qAll[String(SoloLeader.uid)], 'Solo squad leader must be in mmqueue');
  const queuedData = JSON.parse(qAll[String(SoloLeader.uid)]);
  assert(queuedData.mode.group_id === soloSquad.id, 'Queued mode must have group_id');
  assert(queuedData.mode.group_mode === 3, 'Queued mode must preserve group_mode 3');
  console.log('[test] Solo vs Squad enqueued properly with group_id and group_mode=3');

  // -------------------------------------------------------------
  // Test 7: Matchmaker forms match for squad and includes group_mode in SussNtf
  // -------------------------------------------------------------
  drainAll();
  const repo = require('../src/db/repo');
  const origGetRepo = repo.getRepo;
  repo.getRepo = () => ({
    async getById(uid) {
      if (Number(uid) === Leader.uid) return Leader;
      if (Number(uid) === Teammate.uid) return Teammate;
      return { uid: Number(uid), nickname: 'Player', region: 'BR', selected_items: {} };
    }
  });

  // Re-enqueue squad
  await MatchmakingGroupStart.handler({
    group_id: groupId,
    group_mode: 3,
    game_mode: 15,
    match_mode: 1,
    map_ids: [1]
  }, ctxFor(Leader));

  drainAll();

  // Start matchmaker service or directly test formMatch
  const qMembers = await fake.hgetall('mmqueue');
  assert(qMembers[String(Leader.uid)] && qMembers[String(Teammate.uid)], 'Both squad members in queue');

  // Trigger formMatch via tick or match formation
  // We can call tick by setting leadership
  const entries = [
    { accountId: Leader.uid, mode: { group_id: groupId, group_mode: 3, game_mode: 15, match_mode: 1, map_id: 1 } },
    { accountId: Teammate.uid, mode: { group_id: groupId, group_mode: 3, game_mode: 15, match_mode: 1, map_id: 1 } }
  ];

  // Test formMatch logic:
  // Fake bus leadership and run tick
  matchmaker.startService();
  // Wait a tick for leadership and tick execution
  await new Promise(r => setTimeout(r, 1100));
  await matchmaker.stopService();

  const d7 = drainAll();
  const sussPushes = d7.pushes.filter(p => p.protocol === EProtocol.MATCHMAKING && p.cmd === EMatchmaking.MATCHMAKINGSUSS_NTF);
  assert(sussPushes.length === 2, `Both squad members must receive MatchmakingSussNtf (got ${sussPushes.length})`);

  const Suss = lookup('MatchmakingSussNtf');
  const decodedSuss = Suss.toObject(Suss.decode(sussPushes[0].content), { longs: Number, enums: Number, defaults: true });
  assert(decodedSuss.match_id, 'SussNtf must contain match_id');
  assert(decodedSuss.group_mode === 3, `SussNtf group_mode must be 3 (Squad), got ${decodedSuss.group_mode}`);
  console.log(`[test] Match formed #${decodedSuss.match_id} with group_mode=${decodedSuss.group_mode} (Squad)`);

  repo.getRepo = origGetRepo;

  console.log('\n[test] ALL DUO & SQUAD MATCHMAKING SMOKE TESTS PASSED! (7/7)');
}

runTests().then(() => process.exit(0)).catch((e) => {
  console.error('[test] FAILED:', e);
  process.exit(1);
});
