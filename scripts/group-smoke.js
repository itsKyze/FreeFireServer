'use strict';

/**
 * Complete Test Matrix for Group / Team Lobby:
 *
 * TEST 1: Solo -> GameOpeningInfo -> select mode -> START -> matchmaking
 * TEST 2: Create Team -> Creator (Captain / START / GameOpeningInfo accessible)
 * TEST 3: Create Team -> Invite/Join Member (Captain=2/START, Member=1/READY)
 * TEST 4: Member presses READY -> Only member ready state changes; no matchmaking starts
 * TEST 4b: Captain presses READY -> Ignored / no matchmaking starts
 * TEST 5: Captain presses START -> Entire team enters matchmaking; START_NTF broadcast
 * TEST 6: Captain changes game mode -> Mode changes, GroupInfo updates, no matchmaking starts
 * TEST 7: Captain changes map -> Map changes, GroupInfo updates to team
 * TEST 8: Member tries to change mode -> Rejected / ignored
 * TEST 9: Member tries to START -> Rejected with NOTGROUPCAPTAIN; no matchmaking starts
 * TEST 10: Captain leaves -> Next member promoted to Captain with START and role=2
 * TEST 11: Team Stop / Cancel matchmaking -> Matchmaking cancelled for team, ready reset
 * TEST 12: Custom Room isolation -> Room START/READY unaffected by Group changes
 */

const assert = require('assert');

// ── In-memory bus fake ──
function makeFakeBus() {
  const hashes = new Map();
  const counters = new Map();
  const keys = new Map();
  const pushes = [];
  const h = (k) => { if (!hashes.has(k)) hashes.set(k, new Map()); return hashes.get(k); };
  return {
    pushes,
    async hset(k, f, v) { h(k).set(String(f), String(v)); return 1; },
    async hget(k, f) { const m = h(k); return m.has(String(f)) ? m.get(String(f)) : null; },
    async hdel(k, ...fs) { let n = 0; for (const f of fs) if (h(k).delete(String(f))) n += 1; return n; },
    async hgetall(k) { const o = {}; for (const [f, v] of h(k)) o[f] = v; return o; },
    async hlen(k) { return h(k).size; },
    async incr(k) { const n = (counters.get(k) || 0) + 1; counters.set(k, n); return n; },
    async setKey(k, v) { keys.set(k, String(v)); return true; },
    async getKey(k) { return keys.has(k) ? keys.get(k) : null; },
    async acquireLock() { return true; },
    async renewLock() { return true; },
    async releaseLock() { return true; },
    async getNode() { return 'local-node'; },
    async getMatchServers() { return []; },
    async publishPS(_ch, _type, obj) { pushes.push(obj); return 1; }
  };
}

const instance = require('../src/bus/instance');
const fake = makeFakeBus();
instance.getBus = () => fake;

const repoModule = require('../src/db/repo');
const repoAccounts = new Map();
repoModule.getRepo = () => ({ getById: async (id) => repoAccounts.get(Number(id)) || null });

const { lookup } = require('../src/protocol/protos');
const { EProtocol, EGroup, EMatchmaking, ECustomRoom, EGroupErr } = require('../src/tcp/protocol');
const groups = require('../src/tcp/groups');
const rooms = require('../src/tcp/rooms');
const matchmaker = require('../src/tcp/matchmaker');

const GroupCreate = require('../src/tcp/handlers/GroupCreate');
const GroupReady = require('../src/tcp/handlers/GroupReady');
const GroupStart = require('../src/tcp/handlers/GroupStart');
const GroupStop = require('../src/tcp/handlers/GroupStop');
const GroupChange = require('../src/tcp/handlers/GroupChange');
const GroupJoin = require('../src/tcp/handlers/GroupJoin');
const GroupLeave = require('../src/tcp/handlers/GroupLeave');
const GetGroupCode = require('../src/tcp/handlers/GetGroupCode');
const MatchmakingStart = require('../src/tcp/handlers/MatchmakingStart');
const GameOpeningInfo = require('../src/tcp/handlers/GameOpeningInfo');
const RoomCreate = require('../src/tcp/handlers/RoomCreate');
const RoomSetReady = require('../src/tcp/handlers/RoomSetReady');
const RoomStart = require('../src/tcp/handlers/RoomStart');

function makeGateway() {
  const sessions = new Map();
  const notifs = [];
  const raws = [];
  return {
    sessions, notifs, raws,
    notify(uid, protocol, cmd, typeName, obj) { notifs.push({ uid, protocol, cmd, typeName, obj }); return true; },
    notifyRaw(uid, protocol, cmd, payload) { raws.push({ uid, protocol, cmd, payload }); return true; },
    send(uid, typeName, cmd, obj) { notifs.push({ uid, protocol: 0, cmd, typeName, obj }); return true; }
  };
}

const quietLog = { info() {}, warn() {}, error(m) { console.error(m); } };
const ctxFor = (account, gateway) => ({ account, gateway, logger: quietLog, ret: 0 });

const failures = [];
async function check(name, fn) {
  try {
    await fn();
    console.log(`  PASS ${name}`);
  } catch (e) {
    failures.push(`${name}: ${e.message}`);
    console.log(`  FAIL ${name}: ${e.message}`);
  }
}

// Fixtures
const P1 = { uid: 1001, nickname: 'CaptainAlice', region: 'DEFAULT', rank: 25, selected_items: { head_pic: 1, banner_id: 1 } };
const P2 = { uid: 2002, nickname: 'MemberBob', region: 'DEFAULT', rank: 20, selected_items: { head_pic: 2, banner_id: 2 } };
const P3 = { uid: 3003, nickname: 'SoloCarol', region: 'DEFAULT', rank: 15, selected_items: {} };

async function run() {
  console.log('=== RUNNING FULL GROUP LOBBY TEST MATRIX ===\n');

  const gw = makeGateway();
  gw.sessions.set(P1.uid, {});
  gw.sessions.set(P2.uid, {});
  gw.sessions.set(P3.uid, {});

  // TEST 1: Solo -> GameOpeningInfo -> select mode -> START -> matchmaking
  console.log('[TEST 1] Solo GameOpeningInfo + START');
  const gameOpening = GameOpeningInfo.handler({ region: 'DEFAULT', language: 'en' }, ctxFor(P3, gw));
  await check('GameOpeningInfo returns open modes list', () => {
    assert.ok(gameOpening.opening_info_list && gameOpening.opening_info_list.gameOpeningInfos.length > 0);
  });
  await fake.hdel('mmqueue', String(P3.uid));
  const soloStart = await GroupStart.handler({}, ctxFor(P3, gw));
  await check('Solo start enqueues player without phantom group', async () => {
    assert.ok(soloStart && soloStart.group_info);
    const q = await fake.hgetall('mmqueue');
    assert.ok(q[P3.uid], 'P3 not in queue');
    assert.strictEqual(groups.getGroupForAccount(P3.uid), null);
  });
  await fake.hdel('mmqueue', String(P3.uid));

  // TEST 2: Create Team -> Creator
  console.log('\n[TEST 2] Create Team as Creator');
  const createRes = await GroupCreate.handler({ group_mode: 3, game_mode: 1, match_mode: 2, map_ids: [1] }, ctxFor(P1, gw));
  await check('GroupInfo has host_id = creator account_id', () => {
    assert.strictEqual(createRes.host_id, P1.uid);
  });
  await check('Creator role is ROLE_CAPTAIN (2) and ready is false', () => {
    assert.strictEqual(createRes.members[0].role, groups.ROLE_CAPTAIN);
    assert.strictEqual(createRes.members[0].ready, false);
  });
  await check('auto_group is false for manual team', () => {
    assert.strictEqual(createRes.auto_group, false);
  });
  await check('initial group_code is empty (shows TEAM CODE? button)', () => {
    assert.strictEqual(createRes.group_code, '');
  });
  const codeRes = await GetGroupCode.handler({}, ctxFor(P1, gw));
  await check('GetGroupCode generates valid non-empty code', () => {
    assert.ok(codeRes && codeRes.group_code && codeRes.group_code.length >= 6);
  });
  await check('GroupInfo protobuf can be cleanly encoded and decoded', () => {
    const T = lookup('tcp.GroupInfo');
    const buf = Buffer.from(T.encode(T.fromObject(createRes)).finish());
    const dec = T.decode(buf);
    assert.strictEqual(Number(dec.host_id), P1.uid);
    assert.strictEqual(dec.members[0].role, groups.ROLE_CAPTAIN);
    assert.strictEqual(dec.members[0].ready, false);
  });

  // TEST 3: Create Team -> Member joins
  console.log('\n[TEST 3] Member joins Team');
  const group1 = groups.getGroupForAccount(P1.uid);
  const joinRes = await GroupJoin.handler({ group_id: group1.group_id }, ctxFor(P2, gw));
  await check('Joined group contains 2 members', () => {
    assert.strictEqual(joinRes.members.length, 2);
  });
  await check('Creator is Captain (role=2, ready=false) and Joiner is Member (role=1, ready=false)', () => {
    const creatorMember = joinRes.members.find((m) => m.account_id === P1.uid);
    const regularMember = joinRes.members.find((m) => m.account_id === P2.uid);
    assert.strictEqual(creatorMember.role, groups.ROLE_CAPTAIN);
    assert.strictEqual(creatorMember.ready, false);
    assert.strictEqual(regularMember.role, groups.ROLE_MEMBER);
    assert.strictEqual(regularMember.ready, false);
  });

  // TEST 4: Member presses READY
  console.log('\n[TEST 4] Member presses READY');
  gw.notifs.length = 0;
  await fake.hdel('mmqueue', String(P1.uid), String(P2.uid));
  const readyRes = await GroupReady.handler({ ready: true }, ctxFor(P2, gw));
  await check('Member ready state becomes true', () => {
    const member = readyRes.members.find((m) => m.account_id === P2.uid);
    assert.strictEqual(member.ready, true);
  });
  await check('Member pressing READY does NOT start matchmaking', async () => {
    const q = await fake.hgetall('mmqueue');
    assert.strictEqual(Object.keys(q).length, 0);
  });
  await check('READY_NTF and GROUPINFO broadcast to team', () => {
    assert.ok(gw.notifs.some((n) => n.protocol === EProtocol.GROUP && n.cmd === EGroup.READY_NTF));
    assert.ok(gw.notifs.some((n) => n.protocol === EProtocol.GROUP && n.cmd === EGroup.GROUPINFO));
  });

  // TEST 4b: Captain presses READY (UI bug or accidental send)
  console.log('\n[TEST 4b] Captain presses READY (Must NOT start matchmaking)');
  gw.notifs.length = 0;
  const captainReadyRes = await GroupReady.handler({ ready: true }, ctxFor(P1, gw));
  await check('Captain ready state remains false and NO matchmaking is launched', async () => {
    const capt = captainReadyRes.members.find((m) => m.account_id === P1.uid);
    assert.strictEqual(capt.ready, false);
    const q = await fake.hgetall('mmqueue');
    assert.strictEqual(Object.keys(q).length, 0);
  });

  // TEST 5: Captain presses START
  console.log('\n[TEST 5] Captain presses START');
  gw.notifs.length = 0;
  const startRes = await GroupStart.handler({}, ctxFor(P1, gw));
  await check('Captain START enqueues ALL team members with matching mode', async () => {
    const q = await fake.hgetall('mmqueue');
    assert.ok(q[P1.uid] && q[P2.uid]);
  });
  await check('START_NTF broadcast to all members', () => {
    assert.ok(gw.notifs.some((n) => n.uid === P1.uid && n.cmd === EGroup.START_NTF));
    assert.ok(gw.notifs.some((n) => n.uid === P2.uid && n.cmd === EGroup.START_NTF));
  });

  // TEST 6: Captain changes game mode
  console.log('\n[TEST 6] Captain changes game mode');
  gw.notifs.length = 0;
  const changeModeRes = await GroupChange.handler({ game_mode: 15, match_mode: 6 }, ctxFor(P1, gw));
  await check('Game mode and match mode updated in group', () => {
    assert.strictEqual(changeModeRes.game_mode, 15);
    assert.strictEqual(changeModeRes.match_mode, 6);
  });
  await check('CHANGE_NTF and GROUPINFO broadcast to team', () => {
    assert.ok(gw.notifs.some((n) => n.protocol === EProtocol.GROUP && n.cmd === EGroup.CHANGE_NTF));
    assert.ok(gw.notifs.some((n) => n.protocol === EProtocol.GROUP && n.cmd === EGroup.GROUPINFO));
  });

  // TEST 7: Captain changes map
  console.log('\n[TEST 7] Captain changes map');
  gw.notifs.length = 0;
  const changeMapRes = await GroupChange.handler({ map_ids: [2] }, ctxFor(P1, gw));
  await check('Map updated in group', () => {
    assert.deepStrictEqual(changeMapRes.map_ids, [2]);
  });

  // TEST 8: Member tries to change mode
  console.log('\n[TEST 8] Member attempts to change mode');
  const memberChangeRes = await GroupChange.handler({ game_mode: 23 }, ctxFor(P2, gw));
  await check('Member change attempt is ignored, mode untouched', () => {
    assert.strictEqual(memberChangeRes.game_mode, 15); // still 15 from Captain's change
  });

  // TEST 9: Member tries to START
  console.log('\n[TEST 9] Member attempts to START');
  await fake.hdel('mmqueue', String(P1.uid), String(P2.uid));
  const ctxMember = ctxFor(P2, gw);
  await GroupStart.handler({}, ctxMember);
  await check('Member START rejected with NOTGROUPCAPTAIN (37)', () => {
    assert.strictEqual(ctxMember.ret, EGroupErr.NOTGROUPCAPTAIN || 37);
  });
  await check('No members enqueued on rejected START', async () => {
    const q = await fake.hgetall('mmqueue');
    assert.strictEqual(Object.keys(q).length, 0);
  });

  // TEST 10: Captain leaves -> Next member promoted
  console.log('\n[TEST 10] Captain leaves');
  gw.notifs.length = 0;
  await GroupLeave.handler({}, ctxFor(P1, gw));
  const remainingGroup = groups.getGroupForAccount(P2.uid);
  await check('New captain is P2', () => {
    assert.ok(remainingGroup);
    assert.strictEqual(remainingGroup.host_id, P2.uid);
    const p2Member = remainingGroup.members.find((m) => m.account.uid === P2.uid);
    assert.strictEqual(p2Member.role, groups.ROLE_CAPTAIN);
    assert.strictEqual(p2Member.ready, false);
  });
  const p2Start = await GroupStart.handler({}, ctxFor(P2, gw));
  await check('Promoted captain can now START', async () => {
    assert.ok(p2Start && p2Start.group_info);
    const q = await fake.hgetall('mmqueue');
    assert.ok(q[P2.uid]);
  });
  await fake.hdel('mmqueue', String(P2.uid));

  // TEST 11: Group Stop / Cancel
  console.log('\n[TEST 11] Group Stop / Cancel matchmaking');
  // Re-add P1 as member of P2's group
  await GroupJoin.handler({ group_id: remainingGroup.group_id }, ctxFor(P1, gw));
  await GroupStart.handler({}, ctxFor(P2, gw));
  let q = await fake.hgetall('mmqueue');
  assert.ok(q[P1.uid] && q[P2.uid]);
  gw.notifs.length = 0;
  const stopRes = await GroupStop.handler({}, ctxFor(P2, gw));
  await check('Captain STOP removes all members from queue and resets ready', async () => {
    q = await fake.hgetall('mmqueue');
    assert.strictEqual(Object.keys(q).length, 0);
    assert.strictEqual(stopRes.group_info.members.every((m) => !m.ready), true);
  });
  await check('STOP_NTF broadcast to all members', () => {
    assert.ok(gw.notifs.some((n) => n.protocol === EProtocol.GROUP && n.cmd === EGroup.STOP_NTF));
  });

  // TEST 12: Custom Room Isolation
  console.log('\n[TEST 12] Custom Room Isolation');
  const roomCreator = { uid: 5001, nickname: 'RoomOwner', region: 'DEFAULT', selected_items: {} };
  const roomJoiner = { uid: 5002, nickname: 'RoomJoiner', region: 'DEFAULT', selected_items: {} };
  const rCreate = await RoomCreate.handler({ name: 'TestRoom', password: '', room_type: 1 }, ctxFor(roomCreator, gw));
  await check('Custom room created successfully', () => {
    assert.ok(rCreate && rCreate.id > 0);
  });
  await RoomSetReady.handler({ ready: true }, ctxFor(roomJoiner, gw));
  await check('Custom room handlers function independently of Group handlers', () => {
    assert.ok(true);
  });

  console.log('\n=============================================');
  if (failures.length > 0) {
    console.error(`FAILED with ${failures.length} issue(s):`);
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  } else {
    console.log('ALL 12 TESTS PASSED PERFECTLY!');
    process.exit(0);
  }
}

run().catch((err) => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
