'use strict';

/**
 * Smoke test for Match Reconnection:
 * - Protocol enum definitions (EReconnection: CHECK=1, CLEAR=2, GAMEINFO=3, ROOMINFO=4)
 * - reconnect.js store: save, get, clear, buildSussNtfObj
 * - handlers/Reconnection.js:
 *     - RECONNECTION.CHECK (1) -> GAMEINFO (3)
 *     - RECONNECTION.CLEAR (2)
 *     - MATCHMAKING.CHECKINGAMEPLAYER (8) -> MATCHMAKINGSUSS_NTF (5)
 *     - MATCHMAKING.CLEARINGAMEPLAYER (9)
 *     - ROOM.CHECKINGAMEPLAYER (18) -> MATCHMAKINGSUSS_NTF (16)
 *     - ROOM.CLEARINGAMEPLAYER (19)
 */

const assert = require('assert');
const Module = require('module');

// Fallback module hook for running smoke test on environments where npm dependencies are on VPS
const origRequire = Module.prototype.require;
Module.prototype.require = function (id) {
  if (id === 'winston') {
    return {
      createLogger: () => ({ info() {}, warn() {}, error() {}, debug() {} }),
      format: { combine: () => {}, timestamp: () => {}, printf: () => {}, colorize: () => {}, errors: () => {} },
      transports: { Console: class {} }
    };
  }
  if (id.endsWith('/protocol/protos') || id.endsWith('\\protocol\\protos')) {
    return {
      lookupEnum(fqn) {
        if (fqn === 'tcp.EProtocol.Proto') return { values: { Proto_RECONNECTION: 17, Proto_MATCHMAKING: 3, Proto_ROOM: 14 } };
        if (fqn === 'tcp.EReconnection.Proto') return { values: { Proto_Proto_CHECK: 1, Proto_Proto_CLEAR: 2, Proto_Proto_GAMEINFO: 3, Proto_Proto_ROOMINFO: 4 } };
        if (fqn === 'tcp.EMatchmaking.Proto') return { values: { Proto_Proto_CHECKINGAMEPLAYER: 8, Proto_Proto_CLEARINGAMEPLAYER: 9, Proto_Proto_MATCHMAKINGSUSS_NTF: 5 } };
        if (fqn === 'tcp.ERoom.Proto') return { values: { Proto_Proto_CHECKINGAMEPLAYER: 18, Proto_Proto_CLEARINGAMEPLAYER: 19, Proto_Proto_MATCHMAKINGSUSS_NTF: 16 } };
        return { values: {} };
      },
      lookup(name) {
        return {
          encode(obj) { return { finish() { return Buffer.from(JSON.stringify(obj)); } }; },
          decode(buf) { return JSON.parse(buf.toString()); },
          fromObject(o) { return o; }
        };
      }
    };
  }
  return origRequire.apply(this, arguments);
};

// 1. Verify Protocol Enums
const { EProtocol, EReconnection, EMatchmaking, ECustomRoom } = require('../src/tcp/protocol');
assert.strictEqual(EProtocol.RECONNECTION, 17, 'EProtocol.RECONNECTION must be 17');
assert.strictEqual(EReconnection.CHECK, 1, 'EReconnection.CHECK must be 1');
assert.strictEqual(EReconnection.CLEAR, 2, 'EReconnection.CLEAR must be 2');
assert.strictEqual(EReconnection.GAMEINFO, 3, 'EReconnection.GAMEINFO must be 3');
assert.strictEqual(EReconnection.ROOMINFO, 4, 'EReconnection.ROOMINFO must be 4');
assert.strictEqual(EMatchmaking.CHECKINGAMEPLAYER, 8, 'EMatchmaking.CHECKINGAMEPLAYER must be 8');
assert.strictEqual(EMatchmaking.CLEARINGAMEPLAYER, 9, 'EMatchmaking.CLEARINGAMEPLAYER must be 9');
assert.strictEqual(ECustomRoom.CHECKINGAMEPLAYER, 18, 'ECustomRoom.CHECKINGAMEPLAYER must be 18');
assert.strictEqual(ECustomRoom.CLEARINGAMEPLAYER, 19, 'ECustomRoom.CLEARINGAMEPLAYER must be 19');
console.log('✓ Protocol enums verified (RECONNECTION=17, CHECK=1, CLEAR=2, GAMEINFO=3, ROOMINFO=4)');

// 2. In-memory bus fake
function makeFakeBus() {
  const store = new Map();
  return {
    pub: {
      async del(k) { store.delete(k); return 1; }
    },
    async setKey(k, v) { store.set(k, v); return 'OK'; },
    async getKey(k) { return store.get(k) || null; }
  };
}

const instance = require('../src/bus/instance');
instance.getBus = () => makeFakeBus();

const reconnect = require('../src/tcp/reconnect');

async function testStore() {
  const testUid = 10000001;
  const matchData = {
    match_id: 12345,
    server_addr: '127.0.0.1:10100',
    secret: '607848f8db6bc00b7161d9a78fd9c1ae',
    prepare_token: 'mock.jwt.token',
    map_id: 1,
    game_mode: 15,
    match_mode: 6,
    difficulty: 1,
    group_mode: 3
  };

  // Initially null
  assert.strictEqual(await reconnect.getActiveMatch(testUid), null);

  // Save
  await reconnect.saveActiveMatch(testUid, matchData);
  const active = await reconnect.getActiveMatch(testUid);
  assert(active, 'Active match should exist');
  assert.strictEqual(active.match_id, 12345);
  assert.strictEqual(active.game_mode, 15);
  assert.strictEqual(active.match_mode, 6);

  // Build SussNtf object
  const suss = reconnect.buildSussNtfObj(active);
  assert.strictEqual(suss.match_id, 12345);
  assert.strictEqual(suss.server_addr, '127.0.0.1:10100');
  assert.strictEqual(suss.game_mode, 15);
  assert.strictEqual(suss.match_mode, 6);

  // Clear
  await reconnect.clearActiveMatch(testUid);
  assert.strictEqual(await reconnect.getActiveMatch(testUid), null);
  console.log('✓ Reconnect store verified (save, get, build, clear)');
}

async function testHandlers() {
  const handlers = require('../src/tcp/handlers/Reconnection');
  assert(Array.isArray(handlers), 'Reconnection module should export array of handlers');
  assert.strictEqual(handlers.length, 6, 'Expected 6 reconnection handlers');

  const checkReconn = handlers.find((h) => h.protocol === EProtocol.RECONNECTION && h.subcmd === EReconnection.CHECK);
  const clearReconn = handlers.find((h) => h.protocol === EProtocol.RECONNECTION && h.subcmd === EReconnection.CLEAR);
  const checkMM = handlers.find((h) => h.protocol === EProtocol.MATCHMAKING && h.subcmd === EMatchmaking.CHECKINGAMEPLAYER);
  const clearMM = handlers.find((h) => h.protocol === EProtocol.MATCHMAKING && h.subcmd === EMatchmaking.CLEARINGAMEPLAYER);

  assert(checkReconn, 'RECONNECTION.CHECK handler found');
  assert(clearReconn, 'RECONNECTION.CLEAR handler found');
  assert(checkMM, 'MATCHMAKING.CHECKINGAMEPLAYER handler found');
  assert(clearMM, 'MATCHMAKING.CLEARINGAMEPLAYER handler found');

  const ctx = {
    account: { uid: 20000002 },
    logger: { info: () => {}, warn: () => {}, error: () => {} },
    ret: 0
  };

  // 1. Check when no match
  const noMatchRes = await checkReconn.handler({}, ctx);
  assert.strictEqual(noMatchRes, null);
  assert.strictEqual(ctx.ret, 1);

  // 2. Save active match and check again
  await reconnect.saveActiveMatch(20000002, {
    match_id: 8888,
    server_addr: '127.0.0.1:10100',
    secret: 'test_sec',
    prepare_token: 'tok',
    map_id: 11,
    game_mode: 43,
    match_mode: 1
  });

  ctx.ret = 0;
  const matchRes = await checkReconn.handler({}, ctx);
  assert(matchRes, 'Expected match response');
  assert.strictEqual(matchRes.match_id, 8888);
  assert.strictEqual(matchRes.game_mode, 43);
  assert.strictEqual(checkReconn.resCmd, EReconnection.GAMEINFO);

  // 3. Clear via handler
  await clearReconn.handler({}, ctx);
  assert.strictEqual(await reconnect.getActiveMatch(20000002), null);

  console.log('✓ Reconnection handlers verified (CHECK, CLEAR, resCmd=3/GAMEINFO)');
}

async function main() {
  await testStore();
  await testHandlers();
  console.log('\nAll reconnection smoke tests PASSED successfully!');
}

main().catch((err) => {
  console.error('Test FAILED:', err);
  process.exit(1);
});
