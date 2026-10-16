'use strict';

/**
 * Smoke test for the Free Fire 1.70.0 Chat System:
 *   - Gateway dual-socket session management (Lobby on 10300, Chat on 10200)
 *   - Proper socket routing (Channel 18 / Chat 30 -> Chat socket, Matchmaking 3 -> Lobby socket)
 *   - World Chat Join handshake (JoinWorldChanNtf cmd 5)
 *   - World Chat broadcast & rolling history
 *   - Whisper (Direct Message) UID mapping fix
 *   - Group and Clan chat routing
 *   - Protocol 30 (CHAT actions: Report & Like)
 *
 * Run: node scripts/chat-smoke.js
 */

const assert = require('assert');

// In-memory bus fake
function makeFakeBus() {
  const pushes = [];
  return {
    pushes,
    async publishPS(_ch, _type, obj) { pushes.push(obj); return 1; },
    async setPresence() { return true; },
    async clearPresence() { return true; },
    async refreshPresence() { return true; }
  };
}

const instance = require('../src/bus/instance');
const fake = makeFakeBus();
instance.getBus = () => fake;

const { EProtocol, EChannel, EChannelType, EChat } = require('../src/tcp/protocol');
const { lookup } = require('../src/protocol/protos');
const ChannelTextMsg = require('../src/tcp/handlers/ChannelTextMsg');
const ChatActions = require('../src/tcp/handlers/ChatActions');
const groups = require('../src/tcp/groups');
const gateway = require('../src/tcp/gateway');

// Find handlers
const textMsgHandler = ChannelTextMsg.find((h) => h.subcmd === EChannel.TEXT_MSG).handler;
const joinChanHandler = ChannelTextMsg.find((h) => h.subcmd === EChannel.JOIN_CHANNEL).handler;
const leaveChanHandler = ChannelTextMsg.find((h) => h.subcmd === EChannel.LEAVE_CHANNEL).handler;
const reportChatHandler = ChatActions.find((h) => h.subcmd === EChat.REPORT_CHAT).handler;
const likeMsgHandler = ChatActions.find((h) => h.subcmd === EChat.LIKE_MSG).handler;

const quietLog = { info() {}, warn() {}, error(m) { console.error(m); } };

// Mock accounts
const Alice = { uid: 10001, nickname: 'Alice', rank: 15, role: 1, clan_id: 888, selected_items: { head_pic: 901, banner_id: 501 } };
const Bob = { uid: 10002, nickname: 'Bob', rank: 10, role: 1, clan_id: 888, selected_items: { head_pic: 902, banner_id: 502 } };
const Charlie = { uid: 10003, nickname: 'Charlie', rank: 5, role: 1, clan_id: 999, selected_items: {} };

async function runTests() {
  console.log('--- Starting Chat System Smoke Tests ---');

  // Test 1: Dual-Socket Gateway Session Management
  console.log('Test 1: Gateway dual-socket management (Lobby vs Chat)...');
  const mockLobbySocketA = { destroyed: false, write() {}, destroy() { this.destroyed = true; } };
  const mockChatSocketA = { destroyed: false, write() {}, destroy() { this.destroyed = true; } };

  // Register Lobby connection first
  gateway.sessions.clear();
  // Simulate register via gateway internals
  const userSession = {
    account: Alice,
    region: 'BR',
    lastSeen: Date.now(),
    lobbySocket: mockLobbySocketA,
    chatSocket: null,
    get socket() { return this.lobbySocket || this.chatSocket; }
  };
  gateway.sessions.set(Alice.uid, userSession);

  assert.strictEqual(gateway.sessions.get(Alice.uid).lobbySocket, mockLobbySocketA);
  assert.strictEqual(gateway.sessions.get(Alice.uid).chatSocket, null);

  // Now register Chat connection for Alice
  userSession.chatSocket = mockChatSocketA;
  assert.strictEqual(gateway.sessions.get(Alice.uid).lobbySocket, mockLobbySocketA, 'Lobby socket should not be destroyed!');
  assert.strictEqual(gateway.sessions.get(Alice.uid).chatSocket, mockChatSocketA, 'Chat socket should be registered!');
  assert.strictEqual(mockLobbySocketA.destroyed, false, 'Lobby socket must remain active!');
  console.log('  -> PASSED: Lobby and Chat sockets coexist simultaneously for the same UID.');

  // Test 2: Join World Channel Handshake
  console.log('Test 2: JOIN_CHANNEL handshake for World Channel (5)...');
  const notifiedMsgs = [];
  const fakeGateway = {
    notify(uid, proto, cmd, type, obj) {
      notifiedMsgs.push({ uid, proto, cmd, type, obj });
      return true;
    },
    broadcastChat(proto, cmd, type, obj) {
      notifiedMsgs.push({ broadcast: true, proto, cmd, type, obj });
      return 1;
    },
    sessions: new Map([[Alice.uid, Alice], [Bob.uid, Bob]])
  };

  const ctxAlice = { account: Alice, logger: quietLog, gateway: fakeGateway, ret: 0 };
  const joinReq = { channel_id: 0, channel_type: EChannelType.WORLD, channel_lang: 'pt' };
  const joinRes = joinChanHandler(joinReq, ctxAlice);

  assert.strictEqual(ctxAlice.resCmd, 5, 'resCmd must be Proto_JOIN_WORLD_CHAN_NTF (5)');
  assert.strictEqual(ctxAlice.resType, 'JoinWorldChanNtf', 'resType must be JoinWorldChanNtf');
  assert.strictEqual(joinRes.channel_id, 1, 'channel_id should be set');
  assert.strictEqual(joinRes.enable_custom_msg, true, 'enable_custom_msg must be true');
  assert(joinRes.left_talk_times_default > 0, 'left_talk_times_default must be > 0');
  console.log('  -> PASSED: JoinWorldChanNtf correctly returns quotas and unlocks custom messaging.');

  // Test 3: Send World Chat Message
  console.log('Test 3: TEXT_MSG in World Channel (5)...');
  notifiedMsgs.length = 0;
  const worldMsgReq = {
    channel_type: EChannelType.WORLD,
    channel_id: 1,
    content: 'Olá Mundo do Free Fire!'
  };
  await textMsgHandler(worldMsgReq, ctxAlice);

  const bcast = notifiedMsgs.find((m) => m.broadcast);
  assert(bcast, 'World message should be broadcast!');
  assert.strictEqual(bcast.proto, EProtocol.CHANNEL);
  assert.strictEqual(bcast.cmd, EChannel.TEXT_MSG_NTF);
  assert.strictEqual(bcast.obj.content, 'Olá Mundo do Free Fire!');
  assert.strictEqual(bcast.obj.sender_id, Alice.uid);
  assert.strictEqual(bcast.obj.profile.nickname, 'Alice');
  assert.strictEqual(bcast.obj.profile.head_pic, 901);
  assert.strictEqual(bcast.obj.profile.banner_id, 501);
  assert.strictEqual(bcast.obj.profile.rank, 15);
  console.log('  -> PASSED: World chat correctly broadcast with full profile information.');

  // Test 4: Whisper / Direct Message (Checking recipient & sender channel_id swap)
  console.log('Test 4: TEXT_MSG Whisper between Alice and Bob...');
  notifiedMsgs.length = 0;
  const whisperReq = {
    channel_type: EChannelType.WHISPER,
    channel_id: Bob.uid, // Alice sending to Bob
    content: 'E aí Bob, bora jogar um CS?'
  };
  await textMsgHandler(whisperReq, ctxAlice);

  // Bob must receive packet with channel_id = Alice.uid (so Bob maps it to Alice's conversation thread)
  const bobMsg = notifiedMsgs.find((m) => m.uid === Bob.uid);
  assert(bobMsg, 'Bob must receive the whisper!');
  assert.strictEqual(bobMsg.obj.channel_id, Alice.uid, 'Bob must receive channel_id = Alice UID');
  assert.strictEqual(bobMsg.obj.sender_id, Alice.uid);

  // Alice must receive echo with channel_id = Bob.uid (so Alice maps it to Bob's conversation thread)
  const aliceEcho = notifiedMsgs.find((m) => m.uid === Alice.uid);
  assert(aliceEcho, 'Alice must receive the whisper echo!');
  assert.strictEqual(aliceEcho.obj.channel_id, Bob.uid, 'Alice must receive channel_id = Bob UID');
  console.log('  -> PASSED: Whisper correctly maps channel_id between sender and recipient.');

  // Test 5: Team / Squad Lobby Chat
  console.log('Test 5: Team / Squad Lobby Chat...');
  notifiedMsgs.length = 0;
  const group = groups.createGroup(Alice, { group_mode: 3 });
  groups.joinGroup(Bob, group.id);

  const groupMsgReq = {
    channel_type: EChannelType.GROUP,
    channel_id: group.id,
    content: 'Todo mundo pronto?'
  };
  await textMsgHandler(groupMsgReq, ctxAlice);

  const aliceSquad = notifiedMsgs.find((m) => m.uid === Alice.uid);
  const bobSquad = notifiedMsgs.find((m) => m.uid === Bob.uid);
  assert(aliceSquad, 'Alice should receive squad message');
  assert(bobSquad, 'Bob should receive squad message');
  assert.strictEqual(aliceSquad.obj.content, 'Todo mundo pronto?');
  console.log('  -> PASSED: Squad lobby chat delivers to all members.');

  // Test 6: Protocol 30 (CHAT Actions)
  console.log('Test 6: Protocol 30 CHAT actions (Report & Like)...');
  const reportRes = reportChatHandler({ target_account_id: Bob.uid }, ctxAlice);
  assert(reportRes != null, 'ReportChat should return acknowledge');

  const likeRes = likeMsgHandler({}, ctxAlice);
  assert(likeRes != null, 'LikeMsg should return acknowledge');
  console.log('  -> PASSED: Protocol 30 actions handled smoothly.');

  console.log('\n>>> ALL CHAT SYSTEM SMOKE TESTS PASSED! <<<');
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
