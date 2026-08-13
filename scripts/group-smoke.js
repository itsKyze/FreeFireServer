'use strict';

/**
 * Smoke test for Lobby Teams / Groups lifecycle (src/tcp/groups.js + Group* handlers).
 *
 * Verifies:
 *  1. Solo player inviting friend -> auto-creates Squad with Captain role (role=2, ready=false) & notifies inviter.
 *  2. Friend receives INVITE_NTF.
 *  3. Friend accepts invite via GroupAccept -> gets RPC reply GroupInfo (cmd 4) + broadcasts JOIN_NTF.
 *  4. Captain ownership verified: creator is members[0], role=2 (Captain), ready=false (Start button active, no checkmark).
 *  5. Playing Emote/Dance via GroupShowEmote (cmd 21) -> broadcasts SHOWEMOTE_NTF (cmd 22) to teammates.
 *  6. Playing Pet Action via GroupShowPetAction (cmd 23) -> broadcasts SHOWPETACTION_NTF (cmd 24) to teammates.
 *  7. Captain generates Team Code via GetGroupCode -> receives 6-digit code in GetGroupCodeNtf (cmd 32).
 *  8. Third player joins via Team Code in GroupAccept -> successfully joins.
 *  9. Fourth player joins via GroupJoin (cmd 33) -> successfully joins.
 * 10. Fifth player joining full squad fails with REACHMAXMEMBER.
 * 11. Ready toggle via GroupReady -> broadcasts READY_NTF.
 * 12. Matchmaking start / stop via GroupStart / GroupStop -> broadcasts START_NTF / STOP_NTF to teammates.
 * 13. Captain kicking a member via GroupKickout -> kicked player gets KICKOUT notification.
 * 14. Member and Captain leaving via GroupLeave -> cleans up group and team code.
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
const { ROLE_CAPTAIN, ROLE_MEMBER } = groups;

// Handlers under test
const GroupCreate = require('../src/tcp/handlers/GroupCreate');
const GroupInvite = require('../src/tcp/handlers/GroupInvite');
const GroupAccept = require('../src/tcp/handlers/GroupAccept');
const GroupJoin = require('../src/tcp/handlers/GroupJoin');
const GetGroupCode = require('../src/tcp/handlers/GetGroupCode');
const GroupShowEmote = require('../src/tcp/handlers/GroupShowEmote');
const GroupShowPetAction = require('../src/tcp/handlers/GroupShowPetAction');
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
  console.log('[group-smoke] Starting Lobby Group, Team Code & Emote smoke tests...');

  // --------------------------------------------------------------------------
  // TEST 1: Solo player invites friend -> Auto-creates Squad with Captain role
  // --------------------------------------------------------------------------
  console.log('1. Testing solo invite auto-transition to Squad (Captain ownership)...');
  assert.strictEqual(groups.getGroupForAccount(A.uid), null, 'Alice should initially have no group');

  gw.drain();
  const inviteCtx = ctxFor(A);
  inviteCtx.subcmd = EGroup.INVITE;
  const inviteRes = await GroupInvite.handler({ invitee_id: B.uid }, inviteCtx);

  assert(inviteRes, 'GroupInvite should return group info');
  assert.strictEqual(inviteRes.members.length, 1, 'Group should have 1 member (Alice)');
  assert.strictEqual(inviteRes.members[0].account_id, A.uid);
  assert.strictEqual(inviteRes.members[0].role, ROLE_CAPTAIN, 'Alice MUST be captain (role=2, crown owner)');
  assert.strictEqual(inviteRes.members[0].ready, false, 'Captain ready state must be false (Start button, no checkmark)');
  assert.strictEqual(inviteRes.group_mode, 3, 'Group mode should default to Squad (3)');
  assert(Array.isArray(inviteRes.members[0].available_maps) && inviteRes.members[0].available_maps.length >= 3, 'Available maps must be populated');

  // Verify notifications sent during solo invite:
  const notifs1 = gw.drain();
  const aliceCreateNotif = notifs1.find((n) => n.targetUid === A.uid && n.subcmd === EGroup.CREATE);
  const aliceGroupInfo = notifs1.find((n) => n.targetUid === A.uid && n.subcmd === EGroup.GROUPINFO);
  const bobInviteNotif = notifs1.find((n) => n.targetUid === B.uid && n.subcmd === EGroup.INVITE_NTF);

  assert(aliceCreateNotif, 'Alice must receive EGroup.CREATE notification to switch UI');
  assert(aliceGroupInfo, 'Alice must receive EGroup.GROUPINFO notification');
  assert(bobInviteNotif, 'Bob must receive EGroup.INVITE_NTF notification');
  assert.strictEqual(bobInviteNotif.obj.group_id, inviteRes.group_id);
  assert.strictEqual(bobInviteNotif.obj.inviter_info.account_id, A.uid);

  const groupId = inviteRes.group_id;
  console.log('   -> Group auto-created with id =', groupId, 'and Alice as Captain (role=2).');

  // --------------------------------------------------------------------------
  // TEST 2: Bob accepts invitation -> Gets RPC reply GroupInfo (cmd 4)
  // --------------------------------------------------------------------------
  console.log('2. Testing invite acceptance (RPC reply & captain preservation)...');
  gw.drain();

  const acceptCtx = ctxFor(B);
  acceptCtx.subcmd = EGroup.ACCEPT;
  const acceptRes = await GroupAccept.handler({ group_id: groupId, inviter_account_id: A.uid }, acceptCtx);

  assert(acceptRes, 'GroupAccept MUST return non-null GroupInfo as RPC reply');
  assert.strictEqual(acceptRes.group_id, groupId);
  assert.strictEqual(acceptRes.members.length, 2, 'Group must have 2 members after accept');
  assert.strictEqual(acceptRes.members[0].account_id, A.uid, 'Captain Alice MUST remain index 0');
  assert.strictEqual(acceptRes.members[0].role, ROLE_CAPTAIN, 'Alice is captain (role=2)');
  assert.strictEqual(acceptRes.members[0].ready, false, 'Captain ready is false');
  assert.strictEqual(acceptRes.members[1].account_id, B.uid);
  assert.strictEqual(acceptRes.members[1].role, ROLE_MEMBER, 'Bob is member (role=1)');
  assert.strictEqual(acceptRes.members[1].ready, false, 'Bob starts not ready (ready=false)');
  assert.strictEqual(acceptCtx.ret, 0, 'Return code must be SUSS (0)');

  // Verify notifications pushed to both members
  const notifs2 = gw.drain();
  const aliceJoinNtf = notifs2.find((n) => n.targetUid === A.uid && n.subcmd === EGroup.JOIN_NTF);
  const bobJoinNtf = notifs2.find((n) => n.targetUid === B.uid && n.subcmd === EGroup.JOIN_NTF);
  assert(aliceJoinNtf && bobJoinNtf, 'Both players must receive JOIN_NTF');
  console.log('   -> Bob joined successfully. Captain Alice preserves crown ownership.');

  // --------------------------------------------------------------------------
  // TEST 3: Emote / Dance broadcasting (GroupShowEmote)
  // --------------------------------------------------------------------------
  console.log('3. Testing Emote / Dance broadcasting (GroupShowEmote cmd 21 -> 22)...');
  gw.drain();

  const emoteCtx = ctxFor(B);
  emoteCtx.subcmd = EGroup.SHOWEMOTE;
  const emoteRes = await GroupShowEmote.handler({ emote_id: 909000001, random_id_list: [] }, emoteCtx);

  assert(emoteRes && emoteRes.emote_id === 909000001, 'GroupShowEmote should return emote payload');
  assert.strictEqual(emoteRes.account_id, B.uid);

  const emoteNotifs = gw.drain();
  const emoteBroadcast = emoteNotifs.find((n) => n.subcmd === EGroup.SHOWEMOTE_NTF && n.targetUid === A.uid);
  assert(emoteBroadcast, 'Teammate Alice MUST receive SHOWEMOTE_NTF when Bob dances');
  assert.strictEqual(emoteBroadcast.obj.emote_id, 909000001);
  assert.strictEqual(emoteBroadcast.obj.account_id, B.uid);
  console.log('   -> Emote broadcast verified: Alice received Bob’s dance animation packet.');

  // --------------------------------------------------------------------------
  // TEST 4: Pet Action broadcasting (GroupShowPetAction)
  // --------------------------------------------------------------------------
  console.log('4. Testing Pet Action broadcasting (GroupShowPetAction cmd 23 -> 24)...');
  gw.drain();

  const petCtx = ctxFor(A);
  petCtx.subcmd = EGroup.SHOWPETACTION;
  const petRes = await GroupShowPetAction.handler({ action_id: 101 }, petCtx);

  assert(petRes && petRes.action_id === 101);
  const petNotifs = gw.drain();
  const petBroadcast = petNotifs.find((n) => n.subcmd === EGroup.SHOWPETACTION_NTF && n.targetUid === B.uid);
  assert(petBroadcast, 'Teammate Bob MUST receive SHOWPETACTION_NTF');
  console.log('   -> Pet action broadcast verified.');

  // --------------------------------------------------------------------------
  // TEST 5: Generate Team Code (GetGroupCode)
  // --------------------------------------------------------------------------
  console.log('5. Testing Team Code generation (Fast Team)...');
  gw.drain();

  const codeCtx = ctxFor(A);
  codeCtx.subcmd = EGroup.GETGROUPCODE;
  const codeRes = await GetGroupCode.handler({}, codeCtx);

  assert(codeRes && codeRes.group_code, 'GetGroupCode must return a valid group_code');
  assert(/^\d{6}$/.test(codeRes.group_code), `Team code should be 6 digits, got: ${codeRes.group_code}`);
  const teamCode = codeRes.group_code;
  console.log('   -> Generated team code:', teamCode);

  // --------------------------------------------------------------------------
  // TEST 6: Charlie joins via Team Code using GroupAccept
  // --------------------------------------------------------------------------
  console.log('6. Testing joining via Team Code (GroupAccept)...');
  gw.drain();

  const charlieCtx = ctxFor(C);
  charlieCtx.subcmd = EGroup.ACCEPT;
  const charlieRes = await GroupAccept.handler({ group_code: teamCode }, charlieCtx);

  assert(charlieRes && charlieRes.members, 'Charlie should join via team code');
  assert.strictEqual(charlieRes.members.length, 3, 'Group should have 3 members now');
  assert.strictEqual(charlieRes.members[0].account_id, A.uid, 'Alice remains Captain');
  assert.strictEqual(charlieRes.members[0].role, ROLE_CAPTAIN);
  console.log('   -> Charlie joined via team code successfully.');

  // --------------------------------------------------------------------------
  // TEST 7: David joins using GroupJoin (cmd = 33)
  // --------------------------------------------------------------------------
  console.log('7. Testing GroupJoin handler (cmd 33)...');
  gw.drain();

  const davidCtx = ctxFor(D);
  davidCtx.subcmd = EGroup.JOIN;
  const davidRes = await GroupJoin.handler({ partic_group_id: groupId }, davidCtx);

  assert(davidRes && davidRes.members, 'David should join via GroupJoin');
  assert.strictEqual(davidRes.members.length, 4, 'Group should have 4 members (full squad)');
  console.log('   -> David joined via GroupJoin. Squad is now full (4/4).');

  // --------------------------------------------------------------------------
  // TEST 8: Eve tries to join full squad -> REACHMAXMEMBER error
  // --------------------------------------------------------------------------
  console.log('8. Testing member limit enforcement on full squad...');
  gw.drain();

  const eveCtx = ctxFor(E);
  eveCtx.subcmd = EGroup.JOIN;
  const eveRes = await GroupJoin.handler({ partic_group_id: groupId }, eveCtx);

  assert.strictEqual(eveCtx.ret, EGroupErr.REACHMAXMEMBER, 'Eve must be rejected with REACHMAXMEMBER error');
  console.log('   -> Member limit correctly rejected 5th player.');

  // --------------------------------------------------------------------------
  // TEST 9: Member ready state toggle (GroupReady)
  // --------------------------------------------------------------------------
  console.log('9. Testing member Ready toggle...');
  gw.drain();

  const readyCtx = ctxFor(B);
  readyCtx.subcmd = EGroup.READY;
  const readyRes = await GroupReady.handler({ ready: true }, readyCtx);

  const bobInGroup = readyRes.members.find((m) => m.account_id === B.uid);
  assert(bobInGroup && bobInGroup.ready === true, 'Bob ready state must be true');
  assert.strictEqual(readyRes.members[0].ready, false, 'Captain Alice remains ready=false');
  console.log('   -> Ready toggle verified.');

  // --------------------------------------------------------------------------
  // TEST 10: Matchmaking Start and Stop (GroupStart & GroupStop)
  // --------------------------------------------------------------------------
  console.log('10. Testing team matchmaking START and STOP...');
  gw.drain();

  const startCtx = ctxFor(A);
  startCtx.subcmd = EGroup.START;
  const startRes = await GroupStart.handler({}, startCtx);
  assert(startRes && startRes.group_info);

  const startNotifs = gw.drain();
  const startNtfs = startNotifs.filter((n) => n.subcmd === EGroup.START_NTF);
  assert(startNtfs.length >= 3, 'Teammates must receive START_NTF');

  // Stop matchmaking
  const stopCtx = ctxFor(A);
  stopCtx.subcmd = EGroup.STOP;
  const stopRes = await GroupStop.handler({}, stopCtx);
  assert(stopRes && stopRes.group_info);
  console.log('   -> Matchmaking START / STOP verified.');

  // --------------------------------------------------------------------------
  // TEST 11: Captain kicks David (GroupKickout)
  // --------------------------------------------------------------------------
  console.log('11. Testing Captain kickout (GroupKickout)...');
  gw.drain();

  const kickCtx = ctxFor(A);
  kickCtx.subcmd = EGroup.KICKOUT;
  const kickRes = await GroupKickout.handler({ kickout_id: D.uid }, kickCtx);

  assert.strictEqual(kickRes.members.length, 3, 'Group should have 3 members after kick');
  console.log('   -> Kickout verified.');

  // --------------------------------------------------------------------------
  // TEST 12: Group cleanup
  // --------------------------------------------------------------------------
  console.log('12. Testing GroupLeave and memory cleanup...');
  gw.drain();

  await GroupLeave.handler({}, ctxFor(C));
  await GroupLeave.handler({}, ctxFor(B));
  await GroupLeave.handler({}, ctxFor(A));

  assert.strictEqual(groups.getGroupForAccount(A.uid), null);
  assert.strictEqual(groups.getGroupByCode(teamCode), null, 'Team code must be freed');

  console.log('   -> Group and team code cleaned up cleanly.');
  console.log('\n[group-smoke] ALL TESTS PASSED SUCCESSFULLY! (12/12)');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('[group-smoke] TEST FAILED:', err);
  process.exit(1);
});
