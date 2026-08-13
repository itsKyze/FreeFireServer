'use strict';

/**
 * Smoke test for Lobby Teams / Groups lifecycle (src/tcp/groups.js + Group* handlers).
 *
 * Verifies:
 *  1. Solo player inviting friend -> auto-creates group + notifies inviter to transition UI.
 *  2. Friend receives INVITE_NTF.
 *  3. Friend accepts invite via GroupAccept -> gets RPC reply GroupInfo (cmd 4) + broadcasts JOIN_NTF.
 *  4. Captain generates Team Code via GetGroupCode -> receives 6-digit code in GetGroupCodeNtf (cmd 32).
 *  5. Third player joins via Team Code in GroupAccept -> successfully joins.
 *  6. Fourth player joins via GroupJoin (cmd 33) -> successfully joins.
 *  7. Fifth player joining full squad fails with REACHMAXMEMBER.
 *  8. Ready toggle via GroupReady -> broadcasts READY_NTF.
 *  9. Matchmaking start / stop via GroupStart / GroupStop -> broadcasts START_NTF / STOP_NTF to teammates.
 * 10. Captain kicking a member via GroupKickout -> kicked player gets KICKOUT notification.
 * 11. Member and Captain leaving via GroupLeave -> cleans up group and team code.
 *
 * Run with:
 *   node scripts/group-smoke.js
 */

const assert = require('assert');

// In-memory bus fake so tests run isolated without live Redis
function makeFakeBus() {
  const hashes = new Map();
  const counters = new Map();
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
    async publishPS(_ch, _type, obj) { pushes.push(obj); return 1; },
    async setPresence() { return true; },
    async clearPresence() { return true; },
    async enqueueMatchmaking() { return true; },
    async cancelMatchmaking() { return true; }
  };
}

// Patch the bus singleton BEFORE other modules require it
const instance = require('../src/bus/instance');
const fake = makeFakeBus();
instance.getBus = () => fake;

const groups = require('../src/tcp/groups');
const { EProtocol, EGroup, EGroupErr } = require('../src/tcp/protocol');
const { lookup } = require('../src/protocol/protos');

// Handlers under test
const GroupCreate = require('../src/tcp/handlers/GroupCreate');
const GroupInvite = require('../src/tcp/handlers/GroupInvite');
const GroupAccept = require('../src/tcp/handlers/GroupAccept');
const GroupJoin = require('../src/tcp/handlers/GroupJoin');
const GetGroupCode = require('../src/tcp/handlers/GetGroupCode');
const GroupKickout = require('../src/tcp/handlers/GroupKickout');
const GroupChangePubPvt = require('../src/tcp/handlers/GroupChangePubPvt');
const GroupChange = require('../src/tcp/handlers/GroupChange');
const GroupReady = require('../src/tcp/handlers/GroupReady');
const GroupStart = require('../src/tcp/handlers/GroupStart');
const GroupStop = require('../src/tcp/handlers/GroupStop');
const GroupLeave = require('../src/tcp/handlers/GroupLeave');

// Test accounts
const A = { uid: 101, nickname: 'Alice', selected_items: { avatar_id: 101, head_pic: 900, banner_id: 5, clothes: [1001, 1002] } };
const B = { uid: 202, nickname: 'Bob', selected_items: { avatar_id: 102, clothes: [2001] } };
const C = { uid: 303, nickname: 'Charlie', selected_items: {} };
const D = { uid: 404, nickname: 'David', selected_items: {} };
const E = { uid: 505, nickname: 'Eve', selected_items: {} };

const quietLog = { info() {}, warn() {}, error(m) { console.error(m); } };

// Mock gateway capturing notifications
function makeMockGateway() {
  const notifications = []; // { targetUid, protocol, subcmd, typeName, obj }
  return {
    notifications,
    notify(targetUid, protocol, subcmd, typeName, obj) {
      notifications.push({ targetUid, protocol, subcmd, typeName, obj });
      return true;
    },
    drain() {
      return notifications.splice(0);
    }
  };
}

const gw = makeMockGateway();
const ctxFor = (account) => ({
  account,
  logger: quietLog,
  gateway: gw,
  protocol: EProtocol.GROUP,
  subcmd: 0,
  ret: 0
});

async function runTests() {
  console.log('[group-smoke] Starting Lobby Group & Team Code smoke tests...');

  // --------------------------------------------------------------------------
  // TEST 1: Solo player invites friend -> Auto-creates group & pushes UI switch
  // --------------------------------------------------------------------------
  console.log('1. Testing solo invite auto-transition to Duo...');
  assert.strictEqual(groups.getGroupForAccount(A.uid), null, 'Alice should initially have no group');

  gw.drain();
  const inviteCtx = ctxFor(A);
  inviteCtx.subcmd = EGroup.INVITE;
  const inviteRes = await GroupInvite.handler({ invitee_id: B.uid }, inviteCtx);

  assert(inviteRes, 'GroupInvite should return group info');
  assert.strictEqual(inviteRes.members.length, 1, 'Group should have 1 member (Alice)');
  assert.strictEqual(inviteRes.members[0].account_id, A.uid);
  assert.strictEqual(inviteRes.members[0].role, 1, 'Alice should be captain');
  assert(Array.isArray(inviteRes.members[0].available_maps) && inviteRes.members[0].available_maps.length >= 3, 'Available maps must be populated');

  // Verify notifications sent during solo invite:
  // Alice should receive CREATE/JOIN_NTF/GROUPINFO so client switches from solo to team screen
  const notifs1 = gw.drain();
  const aliceCreateNotif = notifs1.find((n) => n.targetUid === A.uid && n.subcmd === EGroup.CREATE);
  const aliceJoinNotif = notifs1.find((n) => n.targetUid === A.uid && n.subcmd === EGroup.JOIN_NTF);
  const bobInviteNotif = notifs1.find((n) => n.targetUid === B.uid && n.subcmd === EGroup.INVITE_NTF);

  assert(aliceCreateNotif, 'Alice must receive EGroup.CREATE notification to switch UI');
  assert(aliceJoinNotif, 'Alice must receive EGroup.JOIN_NTF notification');
  assert(bobInviteNotif, 'Bob must receive EGroup.INVITE_NTF notification');
  assert.strictEqual(bobInviteNotif.obj.group_id, inviteRes.group_id);
  assert.strictEqual(bobInviteNotif.obj.inviter_info.account_id, A.uid);

  const groupId = inviteRes.group_id;
  console.log('   -> Group auto-created with id =', groupId);

  // --------------------------------------------------------------------------
  // TEST 2: Bob accepts invitation -> Gets RPC reply GroupInfo (cmd 4)
  // --------------------------------------------------------------------------
  console.log('2. Testing invite acceptance (RPC reply & member sync)...');
  gw.drain();

  const acceptCtx = ctxFor(B);
  acceptCtx.subcmd = EGroup.ACCEPT;
  const acceptRes = await GroupAccept.handler({ group_id: groupId, inviter_account_id: A.uid }, acceptCtx);

  assert(acceptRes, 'GroupAccept MUST return non-null GroupInfo as RPC reply');
  assert.strictEqual(acceptRes.group_id, groupId);
  assert.strictEqual(acceptRes.members.length, 2, 'Group must have 2 members after accept');
  assert.strictEqual(acceptCtx.ret, 0, 'Return code must be SUSS (0)');

  // Verify notifications pushed to both members
  const notifs2 = gw.drain();
  const aliceJoinNtf = notifs2.find((n) => n.targetUid === A.uid && n.subcmd === EGroup.JOIN_NTF);
  const bobJoinNtf = notifs2.find((n) => n.targetUid === B.uid && n.subcmd === EGroup.JOIN_NTF);
  const aliceGroupInfo = notifs2.find((n) => n.targetUid === A.uid && n.subcmd === EGroup.GROUPINFO);
  const bobGroupInfo = notifs2.find((n) => n.targetUid === B.uid && n.subcmd === EGroup.GROUPINFO);

  assert(aliceJoinNtf, 'Alice must receive JOIN_NTF when Bob joins');
  assert(bobJoinNtf, 'Bob must receive JOIN_NTF when Bob joins');
  assert(aliceGroupInfo, 'Alice must receive GROUPINFO');
  assert(bobGroupInfo, 'Bob must receive GROUPINFO');
  console.log('   -> Bob joined successfully, both players received notifications.');

  // --------------------------------------------------------------------------
  // TEST 3: Switch mode to Squad (GroupChange)
  // --------------------------------------------------------------------------
  console.log('3. Testing mode switch to Squad (group_mode = 3)...');
  gw.drain();
  const changeCtx = ctxFor(A);
  changeCtx.subcmd = EGroup.CHANGE;
  const changeRes = await GroupChange.handler({ group_mode: 3 }, changeCtx);
  assert.strictEqual(changeRes.group_mode, 3, 'Group mode should now be Squad (3)');

  // --------------------------------------------------------------------------
  // TEST 4: Generate Team Code (GetGroupCode)
  // --------------------------------------------------------------------------
  console.log('4. Testing Team Code generation (Fast Team)...');
  gw.drain();

  const codeCtx = ctxFor(A);
  codeCtx.subcmd = EGroup.GETGROUPCODE;
  const codeRes = await GetGroupCode.handler({}, codeCtx);

  assert(codeRes && codeRes.group_code, 'GetGroupCode must return a valid group_code');
  assert(/^\d{6}$/.test(codeRes.group_code), `Team code should be 6 digits, got: ${codeRes.group_code}`);
  console.log('   -> Generated team code:', codeRes.group_code);

  const teamCode = codeRes.group_code;
  const groupNow = groups.getGroupForAccount(A.uid);
  assert.strictEqual(groupNow.group_code, teamCode);

  // --------------------------------------------------------------------------
  // TEST 5: Charlie joins via Team Code using GroupAccept
  // --------------------------------------------------------------------------
  console.log('5. Testing joining via Team Code (GroupAccept)...');
  gw.drain();

  const charlieCtx = ctxFor(C);
  charlieCtx.subcmd = EGroup.ACCEPT;
  const charlieRes = await GroupAccept.handler({ group_code: teamCode }, charlieCtx);

  assert(charlieRes && charlieRes.members, 'Charlie should join via team code');
  assert.strictEqual(charlieRes.members.length, 3, 'Group should have 3 members now');
  assert.strictEqual(groups.getGroupForAccount(C.uid).group_id, groupId);
  console.log('   -> Charlie joined via team code successfully.');

  // --------------------------------------------------------------------------
  // TEST 6: David joins using GroupJoin (cmd = 33)
  // --------------------------------------------------------------------------
  console.log('6. Testing GroupJoin handler (cmd 33)...');
  gw.drain();

  const davidCtx = ctxFor(D);
  davidCtx.subcmd = EGroup.JOIN;
  const davidRes = await GroupJoin.handler({ partic_group_id: groupId }, davidCtx);

  assert(davidRes && davidRes.members, 'David should join via GroupJoin');
  assert.strictEqual(davidRes.members.length, 4, 'Group should have 4 members (full squad)');
  console.log('   -> David joined via GroupJoin. Squad is now full (4/4).');

  // --------------------------------------------------------------------------
  // TEST 7: Eve tries to join full squad -> REACHMAXMEMBER error
  // --------------------------------------------------------------------------
  console.log('7. Testing member limit enforcement on full squad...');
  gw.drain();

  const eveCtx = ctxFor(E);
  eveCtx.subcmd = EGroup.JOIN;
  const eveRes = await GroupJoin.handler({ partic_group_id: groupId }, eveCtx);

  assert.strictEqual(eveCtx.ret, EGroupErr.REACHMAXMEMBER, 'Eve must be rejected with REACHMAXMEMBER error');
  assert.strictEqual(groups.getGroupForAccount(E.uid), null, 'Eve must not be in group');
  console.log('   -> Member limit correctly rejected 5th player.');

  // --------------------------------------------------------------------------
  // TEST 8: Member ready state toggle (GroupReady)
  // --------------------------------------------------------------------------
  console.log('8. Testing member Ready toggle...');
  gw.drain();

  const readyCtx = ctxFor(B);
  readyCtx.subcmd = EGroup.READY;
  const readyRes = await GroupReady.handler({ ready: true }, readyCtx);

  const bobInGroup = readyRes.members.find((m) => m.account_id === B.uid);
  assert(bobInGroup && bobInGroup.ready === true, 'Bob ready state must be true');

  const readyNotifs = gw.drain();
  const readyNtf = readyNotifs.find((n) => n.subcmd === EGroup.READY_NTF);
  assert(readyNtf, 'READY_NTF must be broadcast');
  console.log('   -> Ready toggle verified.');

  // --------------------------------------------------------------------------
  // TEST 9: Matchmaking Start and Stop (GroupStart & GroupStop)
  // --------------------------------------------------------------------------
  console.log('9. Testing team matchmaking START and STOP...');
  gw.drain();

  const startCtx = ctxFor(A);
  startCtx.subcmd = EGroup.START;
  const startRes = await GroupStart.handler({}, startCtx);
  assert(startRes && startRes.group_info, 'GroupStart should return GroupStartNtf');

  const startNotifs = gw.drain();
  const startNtfs = startNotifs.filter((n) => n.subcmd === EGroup.START_NTF);
  assert(startNtfs.length >= 3, 'Teammates Bob, Charlie, David must receive START_NTF');

  // Stop matchmaking
  const stopCtx = ctxFor(A);
  stopCtx.subcmd = EGroup.STOP;
  const stopRes = await GroupStop.handler({}, stopCtx);
  assert(stopRes && stopRes.group_info, 'GroupStop should return GroupStopNtf');

  const stopNotifs = gw.drain();
  const stopNtfs = stopNotifs.filter((n) => n.subcmd === EGroup.STOP_NTF);
  assert(stopNtfs.length >= 3, 'Teammates must receive STOP_NTF');
  console.log('   -> Team matchmaking START / STOP broadcasts verified.');

  // --------------------------------------------------------------------------
  // TEST 10: Captain kicks David (GroupKickout)
  // --------------------------------------------------------------------------
  console.log('10. Testing Captain kickout (GroupKickout)...');
  gw.drain();

  const kickCtx = ctxFor(A);
  kickCtx.subcmd = EGroup.KICKOUT;
  const kickRes = await GroupKickout.handler({ kickout_id: D.uid }, kickCtx);

  assert.strictEqual(kickRes.members.length, 3, 'Group should have 3 members after kick');
  assert.strictEqual(groups.getGroupForAccount(D.uid), null, 'David should no longer be in group');

  const kickNotifs = gw.drain();
  const davidLeaveNtf = kickNotifs.find((n) => n.targetUid === D.uid && n.subcmd === EGroup.LEAVE_NTF);
  assert(davidLeaveNtf, 'David must receive LEAVE_NTF with kick reason');
  assert.strictEqual(davidLeaveNtf.obj.reason, 5, 'Reason must be KICKOUT (5)');
  console.log('   -> Kickout verified.');

  // --------------------------------------------------------------------------
  // TEST 11: Member leaves and Captain leaves (GroupLeave & Cleanup)
  // --------------------------------------------------------------------------
  console.log('11. Testing GroupLeave and memory cleanup...');
  gw.drain();

  // Charlie leaves
  const leaveCtxC = ctxFor(C);
  leaveCtxC.subcmd = EGroup.LEAVE;
  await GroupLeave.handler({}, leaveCtxC);
  assert.strictEqual(groups.getGroupForAccount(C.uid), null);

  // Bob leaves
  const leaveCtxB = ctxFor(B);
  leaveCtxB.subcmd = EGroup.LEAVE;
  await GroupLeave.handler({}, leaveCtxB);
  assert.strictEqual(groups.getGroupForAccount(B.uid), null);

  // Captain Alice leaves -> group destroyed & code cleaned up
  const leaveCtxA = ctxFor(A);
  leaveCtxA.subcmd = EGroup.LEAVE;
  await GroupLeave.handler({}, leaveCtxA);
  assert.strictEqual(groups.getGroupForAccount(A.uid), null);
  assert.strictEqual(groups.getGroupByCode(teamCode), null, 'Team code must be freed');

  console.log('   -> Group and team code cleaned up cleanly.');
  console.log('\n[group-smoke] ALL TESTS PASSED SUCCESSFULLY! (11/11)');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('[group-smoke] TEST FAILED:', err);
  process.exit(1);
});
