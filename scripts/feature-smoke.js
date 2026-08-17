'use strict';

// Feature smoke: regression harness for the four broken feature clusters —
//   1. World chat / world recruitment lock  (Channel.js world-secret stability)
//   2. Team invitations in solo mode        (GroupInvite.js)
//   3. Team owner recognition / team start  (GroupStart.js + MatchmakingStart.js)
//   4. Starting location + player skills    (RoomStart.js mode propagation +
//                                          matchmaker.buildPrepareToken skill slots)
// Driven through the REAL handler modules against an in-memory Redis fake and a
// capture-gateway — no live Redis, DB, or client needed. Follows the repo's
// *-smoke.js convention (see room-smoke.js).
//   node scripts/feature-smoke.js        (exit 1 with a failure list on regression)

const assert = require('assert');

// ── In-memory bus fake (superset of room-smoke's: rooms + matchmaker + fleet) ──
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

// Patch the bus + repo singletons BEFORE any target module captures them
// (they destructure getBus/getRepo at require time).
const instance = require('../src/bus/instance');
const fake = makeFakeBus();
instance.getBus = () => fake;

const repoModule = require('../src/db/repo');
const repoAccounts = new Map(); // uid -> account doc served to RoomStart's getById
repoModule.getRepo = () => ({ getById: async (id) => repoAccounts.get(Number(id)) || null });

const config = require('../config/default');
const jwt = require('../src/utils/jwt');
const { lookup } = require('../src/protocol/protos');
const { EProtocol, EChannel, EGroup, ECustomRoom, EGroupErr } = require('../src/tcp/protocol');
const groups = require('../src/tcp/groups');
const rooms = require('../src/tcp/rooms');
const matchmaker = require('../src/tcp/matchmaker');
const channelHandlers = require('../src/tcp/handlers/Channel');
const GroupInvite = require('../src/tcp/handlers/GroupInvite');
const GroupStart = require('../src/tcp/handlers/GroupStart');
const MatchmakingStart = require('../src/tcp/handlers/MatchmakingStart');
const RoomStart = require('../src/tcp/handlers/RoomStart');

const handleJoin = channelHandlers.find((r) => r.subcmd === EChannel.JOIN_CHANNEL).handler;
const handleTextMsg = channelHandlers.find((r) => r.subcmd === EChannel.TEXT_MSG).handler;

// ── Capture gateway: records notify/notifyRaw exactly as the real gateway sends ──
function makeGateway() {
  const sessions = new Map(); // uid -> session stub (keys drive world fan-out)
  const notifs = [];          // { uid, protocol, cmd, typeName, obj }
  const raws = [];            // { uid, protocol, cmd, payload }
  return {
    sessions, notifs, raws,
    notify(uid, protocol, cmd, typeName, obj) { notifs.push({ uid, protocol, cmd, typeName, obj }); return true; },
    notifyRaw(uid, protocol, cmd, payload) { raws.push({ uid, protocol, cmd, payload }); return true; },
    send(uid, typeName, cmd, obj) { notifs.push({ uid, protocol: 0, cmd, typeName, obj }); return true; }
  };
}

const quietLog = { info() {}, warn() {}, error(m) { console.error(m); } };
const ctxFor = (account, gateway) => ({ account, gateway, logger: quietLog, ret: 0 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function decodeRaw(raw, typeName) {
  const T = lookup(typeName);
  return T.toObject(T.decode(Buffer.isBuffer(raw.payload) ? raw.payload : Buffer.from(raw.payload)), { longs: Number, enums: Number, defaults: true });
}
function decodePush(push, typeName) {
  const T = lookup(typeName);
  return T.toObject(T.decode(Buffer.isBuffer(push.content) ? push.content : Buffer.from(push.content)), { longs: Number, enums: Number, defaults: true });
}

// ── Failure-collecting check (so one broken area doesn't hide the others) ──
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

// ── Fixtures ──
const A = { // team captain, skills equipped + synced
  uid: 1001, nickname: 'Alice', region: 'ME', rank: 21,
  selected_items: { head_pic: 900, banner_id: 5, slots: [406, 206, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  profile: { profiles: [{ is_selected: true, avatar_id: 101000001, equiped_skills: [{ slot_id: 0, skill_id: 406 }, { slot_id: 1, skill_id: 206 }] }] }
};
const B = { uid: 2002, nickname: 'Bob', region: 'ME', selected_items: {} };
const C = { uid: 3003, nickname: 'Carol', region: 'ME', selected_items: {} }; // solo player
const D = { // skills ONLY in the profile (selected_items.slots empty — stale cache)
  uid: 4004, nickname: 'Dana', region: 'ME', selected_items: {},
  profile: { profiles: [{ is_selected: true, avatar_id: 101000001, equiped_skills: [{ slot_id: 0, skill_id: 1306 }, { slot_id: 2, skill_id: 2006 }] }] }
};

async function main() {
  // ═══ T1: world-chat join issues a STABLE secret (chat/recruitment unlock) ═══
  console.log('\n[T1] World chat join — stable channel secret + unlock signals');
  const gw1 = makeGateway();
  const uid = 11;
  gw1.sessions.set(uid, {});
  const join1 = await handleJoin({ channel_id: 0, channel_type: 5, channel_lang: 'ar', channel_secret: '' }, ctxFor({ uid }, gw1));
  await check('JOIN_CHANNEL(world) returns a non-empty channel_secret', () => assert.ok(join1.channel_secret && join1.channel_secret.length >= 8));
  const worldNtf1 = gw1.raws.find((r) => r.uid === uid && r.protocol === EProtocol.CHANNEL && r.cmd === EChannel.JOIN_WORLD_CHAN_NTF);
  await check('JOIN_WORLD_CHAN_NTF(5) pushed', () => assert.ok(worldNtf1));
  await check('world NTF secret == join reply secret (no desync)', () => {
    assert.strictEqual(decodeRaw(worldNtf1, 'tcp.ChannelIDReq').channel_secret, join1.channel_secret);
  });
  await check('ChatMutedTTLNtf(6) pushed (unmuted)', () =>
    assert.ok(gw1.raws.some((r) => r.uid === uid && r.protocol === EProtocol.CHANNEL && r.cmd === 6)));
  // Rejoin WITH the cached secret (client reopening the chat tab).
  const join2 = await handleJoin({ channel_id: 0, channel_type: 5, channel_lang: 'ar', channel_secret: join1.channel_secret }, ctxFor({ uid }, gw1));
  await check('rejoin with cached secret keeps the same secret', () => assert.strictEqual(join2.channel_secret, join1.channel_secret));
  // Rejoin WITHOUT a secret (fresh client state) — must NOT rotate.
  const join3 = await handleJoin({ channel_id: 0, channel_type: 5, channel_lang: 'ar', channel_secret: '' }, ctxFor({ uid }, gw1));
  await check('rejoin without secret keeps the stored secret stable (no rotation)', () => assert.strictEqual(join3.channel_secret, join1.channel_secret));

  // ═══ T2: world chat text fan-out ═══
  console.log('\n[T2] World chat text message fan-out');
  gw1.sessions.set(22, {});
  await handleJoin({ channel_id: 0, channel_type: 5, channel_lang: 'ar', channel_secret: '' }, ctxFor({ uid: 22 }, gw1));
  gw1.notifs.length = 0;
  await handleTextMsg({ channel_id: 0, channel_type: 5, content: 'hello world' }, ctxFor({ uid, nickname: 'P11' }, gw1));
  await check('TEXT_MSG_NTF(2) reaches every online session', () => {
    for (const target of [11, 22]) {
      assert.ok(gw1.notifs.some((n) => n.uid === target && n.protocol === EProtocol.CHANNEL && n.cmd === EChannel.TEXT_MSG_NTF), `missing delivery to uid=${target}`);
    }
  });

  // ═══ T3: team invitation while SOLO ═══
  console.log('\n[T3] Team invite in solo mode (auto-creates squad, delivers INVITE_NTF)');
  const gw3 = makeGateway();
  gw3.sessions.set(A.uid, {}); gw3.sessions.set(B.uid, {});
  let inviteInfo = null, inviteErr = null;
  try { inviteInfo = await GroupInvite.handler({ invitee_id: B.uid }, ctxFor(A, gw3)); }
  catch (e) { inviteErr = e; }
  await check('invite handler does not throw', () => assert.ifError(inviteErr));
  await check('solo inviter becomes CAPTAIN of an auto-created squad', () => {
    assert.ok(inviteInfo, 'no GroupInfo returned');
    assert.strictEqual(Number(inviteInfo.members[0].account_id), A.uid);
    assert.strictEqual(inviteInfo.members[0].role, groups.ROLE_CAPTAIN);
    assert.strictEqual(inviteInfo.group_mode, 3);
  });
  await check('invitee receives INVITE_NTF(3)', () =>
    assert.ok(gw3.notifs.some((n) => n.uid === B.uid && n.protocol === EProtocol.GROUP && n.cmd === EGroup.INVITE_NTF)));
  await sleep(200); // GroupInvite's delayed GROUPINFO rebroadcast
  gw3.notifs.length = 0;
  try { await GroupInvite.handler({ invitee_id: 0, channel_type: 1 }, ctxFor(A, gw3)); }
  catch (e) { failures.push(`recruitment broadcast threw: ${e.message}`); console.log(`  FAIL recruitment broadcast threw: ${e.message}`); }
  await check('recruitment reaches world chat (TextMsgReq on CHANNEL) + invite NTF for everyone', () => {
    for (const target of [A.uid, B.uid]) {
      assert.ok(gw3.notifs.some((n) => n.uid === target && n.protocol === 18 && n.cmd === 2 && n.obj && n.obj.msg_type === 1), `missing recruit card for uid=${target}`);
      assert.ok(gw3.notifs.some((n) => n.uid === target && n.protocol === EProtocol.GROUP && n.cmd === EGroup.INVITE_NTF), `missing INVITE_NTF for uid=${target}`);
    }
  });

  // ═══ T4: team owner recognition / team start ═══
  console.log('\n[T4] Team start — only the captain can start; captain start works; no phantom groups');
  // Setup: ensure Alice captains a team with Bob (via the invite result, or directly
  // if the invite path is broken — T4 tests START, independent of the invite bug).
  if (inviteInfo && !groups.getGroupForAccount(A.uid)) groups.create(A, { group_mode: 3 }, gw3);
  if (!groups.getGroupForAccount(A.uid)) groups.create(A, { group_mode: 3 }, gw3);
  groups.join(B, groups.getGroupForAccount(A.uid).group_id, gw3); // Bob accepts -> member of Alice's group
  gw3.notifs.length = 0;
  const ctxB = ctxFor(B, gw3);
  const memberStart = await GroupStart.handler({}, ctxB);
  await check('member START is rejected with NOTGROUPCAPTAIN', () => {
    assert.strictEqual(ctxB.ret, EGroupErr.NOTGROUPCAPTAIN || 37);
    assert.ok(memberStart != null && typeof memberStart === 'object', 'must still reply (empty payload) so the client sees ret');
  });
  await check('rejected member START enqueues nobody and broadcasts nothing', async () => {
    assert.strictEqual(Object.keys(await fake.hgetall('mmqueue')).length, 0);
    assert.ok(!gw3.notifs.some((n) => n.protocol === EProtocol.GROUP && n.cmd === EGroup.START_NTF));
  });
  const ctxA = ctxFor(A, gw3);
  const captainStart = await GroupStart.handler({}, ctxA);
  await check('captain START succeeds and replies with GroupStartNtf', () => {
    assert.strictEqual(ctxA.ret, 0);
    assert.ok(captainStart && captainStart.group_info, 'missing group_info');
    assert.strictEqual(Number(captainStart.group_info.members[0].account_id), A.uid);
  });
  await check('captain START enqueues the whole team', async () => {
    const q = await fake.hgetall('mmqueue');
    assert.ok(q[A.uid] && q[B.uid], `queue = ${Object.keys(q)}`);
  });
  await check('START_NTF(10) broadcast to every teammate', () => {
    for (const target of [A.uid, B.uid]) {
      assert.ok(gw3.notifs.some((n) => n.uid === target && n.protocol === EProtocol.GROUP && n.cmd === EGroup.START_NTF), `missing START_NTF for uid=${target}`);
    }
  });
  await fake.hdel('mmqueue', String(A.uid), String(B.uid));
  // MatchmakingStart (mode-panel START) must enforce the same ownership.
  const ctxB2 = ctxFor(B, gw3);
  const mmMember = await MatchmakingStart.handler({ map_ids: [1], game_mode: 1 }, ctxB2);
  await check('member MATCHMAKING/START in a team is rejected with NOTGROUPCAPTAIN', () => {
    assert.strictEqual(ctxB2.ret, EGroupErr.NOTGROUPCAPTAIN || 37);
    assert.ok(mmMember != null, 'must still reply so the client sees ret');
  });
  const ctxA2 = ctxFor(A, gw3);
  await MatchmakingStart.handler({ map_ids: [1], game_mode: 1 }, ctxA2);
  await check('captain MATCHMAKING/START enqueues the team', async () => {
    const q = await fake.hgetall('mmqueue');
    assert.ok(q[A.uid] && q[B.uid], `queue = ${Object.keys(q)}`);
  });
  await fake.hdel('mmqueue', String(A.uid), String(B.uid));
  // Solo start must NOT register a phantom group (state pollution hijacks later starts).
  const soloStart = await GroupStart.handler({}, ctxFor(C, gw3));
  await check('solo START replies with a (transient) group_info and enqueues the player', async () => {
    assert.ok(soloStart && soloStart.group_info, 'missing group_info');
    const q = await fake.hgetall('mmqueue');
    assert.ok(q[C.uid], 'solo player not enqueued');
  });
  await check('solo START does NOT create a phantom stored group', () =>
    assert.strictEqual(groups.getGroupForAccount(C.uid), null));
  await fake.hdel('mmqueue', String(C.uid));

  // ═══ T5: prepare_token carries map/mode + equipped skills ═══
  console.log('\n[T5] buildPrepareToken — mode verbatim + skill slots (incl. stale-cache self-heal)');
  const tokA = matchmaker.buildPrepareToken(A, 77, 0, { map_id: 2, game_mode: 15, match_mode: 1 });
  const claimsA = jwt.verify(tokA, config.match.jwtSecret);
  await check('token carries the requested map_id/game_mode verbatim', () => {
    assert.strictEqual(claimsA.map_id, 2);
    assert.strictEqual(claimsA.game_mode, 15);
  });
  await check('token show.slots carries the equipped skills', () => {
    assert.ok(claimsA.show.slots.includes(406) && claimsA.show.slots.includes(206), `slots = ${claimsA.show.slots}`);
  });
  const tokD = matchmaker.buildPrepareToken(D, 78, 0, { map_id: 1, game_mode: 1 });
  const claimsD = jwt.verify(tokD, config.match.jwtSecret);
  await check('empty selected_items.slots self-heals from profile equiped_skills', () => {
    assert.ok(claimsD.show.slots.includes(1306) && claimsD.show.slots.includes(2006), `slots = ${claimsD.show.slots}`);
  });
  // Skin-only cache must MERGE skills in (not wipe skins).
  const E = {
    uid: 5005, nickname: 'Eve', region: 'ME',
    selected_items: { slots: [203000001, 203000002, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    profile: { profiles: [{ is_selected: true, avatar_id: 101000001, equiped_skills: [{ slot_id: 0, skill_id: 406 }, { slot_id: 1, skill_id: 2006 }] }] }
  };
  const tokE = matchmaker.buildPrepareToken(E, 79, 0, { map_id: 1, game_mode: 15 });
  const claimsE = jwt.verify(tokE, config.match.jwtSecret);
  await check('skin-only slots merge skills without dropping skins', () => {
    assert.ok(claimsE.show.slots.includes(406) && claimsE.show.slots.includes(2006), `skills missing: ${claimsE.show.slots}`);
    assert.ok(claimsE.show.slots.includes(203000001) && claimsE.show.slots.includes(203000002), `skins wiped: ${claimsE.show.slots}`);
  });

  // ═══ T5b: ChooseSlots must not permanently wipe skills ═══
  console.log('\n[T5b] ChooseSlots — preserve skills when client sends skin-only slots');
  const ChooseSlots = require('../src/handlers/ChooseSlots');
  const chooseAcc = {
    uid: 6006, nickname: 'Fay',
    selected_items: { slots: [406, 206, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    profile: { profiles: [{ is_selected: true, avatar_id: 101000001, equiped_skills: [{ slot_id: 0, skill_id: 406 }, { slot_id: 1, skill_id: 206 }] }] },
  };
  const chooseCtx = {
    account: chooseAcc,
    logger: quietLog,
    savePlayer() { /* in-memory */ }
  };
  const chooseRes = await ChooseSlots.handler({ slots: [203000099, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, chooseCtx);
  await check('ChooseSlots restores skills into persisted selected_items.slots', () => {
    assert.ok(chooseAcc.selected_items.slots.includes(406) && chooseAcc.selected_items.slots.includes(206),
      `persisted = ${chooseAcc.selected_items.slots}`);
    assert.ok(chooseAcc.selected_items.slots.includes(203000099), `skin dropped: ${chooseAcc.selected_items.slots}`);
    assert.ok(chooseRes.items.slots.includes(406), `response missing skills: ${chooseRes.items.slots}`);
  });

  // ═══ T6: custom-room START propagates the room's map/mode into the token ═══
  console.log('\n[T6] RoomStart — room map/mode reach the match-server claims');
  repoAccounts.set(A.uid, A);
  const room = await rooms.create(A, { room_name: 'T6', map_id: 2, game_mode: 15, group_mode: 3, max_member_num: 8, room_type: 1 });
  fake.pushes.length = 0;
  await RoomStart.handler({ room_id: room.id }, ctxFor(A, makeGateway()));
  const sussPush = fake.pushes.find((p) => p.cmd === ECustomRoom.MATCHMAKINGSUSS_NTF && Number(p.target_account_id) === A.uid);
  await check('MATCHMAKINGSUSS_NTF pushed to the room owner', () => assert.ok(sussPush));
  await check('suss carries the room map/mode', () => {
    const suss = decodePush(sussPush, 'MatchmakingSussNtf');
    assert.strictEqual(Number(suss.map_id), 2);
    assert.strictEqual(Number(suss.game_mode), 15);
  });
  await check('prepare_token claims carry the room map/mode (not the 1/15 default)', () => {
    const suss = decodePush(sussPush, 'MatchmakingSussNtf');
    const claims = jwt.verify(suss.prepare_token, config.match.jwtSecret);
    assert.strictEqual(claims.map_id, 2, `token map_id = ${claims.map_id}`);
    assert.strictEqual(claims.game_mode, 15, `token game_mode = ${claims.game_mode}`);
  });
  await check('room member token carries equipped skills too', () => {
    const suss = decodePush(sussPush, 'MatchmakingSussNtf');
    const claims = jwt.verify(suss.prepare_token, config.match.jwtSecret);
    assert.ok(claims.show.slots.includes(406), `slots = ${claims.show.slots}`);
  });

  // ── summary ──
  console.log('');
  if (failures.length) {
    console.error(`FEATURE SMOKE FAILED — ${failures.length} check(s):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log('feature smoke OK');
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
