'use strict';

/**
 * Smoke test for the team lobby captain + team code flow.
 *
 *  1. GROUP/GETGROUPCODE (5:31) resolves to a working handler. A broken duplicate
 *     (GroupGetCode.js) used to override it and throw, so no team code was ever issued.
 *  2. The captain's team code lets a second player join through GROUP/ACCEPT.
 *  3. On GROUP/CREATE the GROUPINFO (14) push reaches the creator AFTER the CREATE
 *     reply, with the creator as Captain (role 2) and ready=false. A push that arrives
 *     before the reply is dropped by the client, which then shows READY and no crown.
 *
 * Run:
 *   node scripts/group-code-smoke.js
 */

const assert = require('assert');
const { EProtocol, EGroup } = require('../src/tcp/protocol');
const router = require('../src/tcp/router');
const groups = require('../src/tcp/groups');

const logger = { info() {}, warn() {}, error() {}, debug() {} };

function makeGateway() {
  const sent = [];
  return {
    sent,
    notify(uid, protocol, cmd, type, payload, ret = 0) {
      sent.push({ uid, protocol, cmd, type, payload, ret, at: process.hrtime.bigint() });
      return true;
    }
  };
}

function account(uid, nickname) {
  return { uid, account_id: uid, nickname, region: 'RU', level: 30 };
}

async function call(protocol, subcmd, reqObj, acc, gateway) {
  const r = router.routes.get(`${protocol}:${subcmd}`);
  assert.ok(r, `route ${protocol}:${subcmd} registered`);
  const ctx = { protocol, subcmd, account: acc, region: 'RU', logger, gateway, ret: 0 };
  const res = await r.fn(reqObj, ctx);
  return { res, ret: ctx.ret, at: process.hrtime.bigint() };
}

(async () => {
  const gw = makeGateway();
  const captain = account(10000001, 'Captain');
  const member = account(10000002, 'Member');

  // --- 3. create: reply first, captain push afterwards ---------------------
  const created = await call(EProtocol.GROUP, EGroup.CREATE, { group_mode: 3, game_mode: 1, match_mode: 1 }, captain, gw);
  assert.strictEqual(created.ret, 0, 'create ret 0');
  const pushedBeforeReply = gw.sent.filter((s) => s.cmd === EGroup.GROUPINFO && s.at <= created.at);
  assert.strictEqual(pushedBeforeReply.length, 0, 'no GROUPINFO push before the CREATE reply');
  assert.strictEqual(created.res.members[0].role, groups.ROLE_CAPTAIN, 'creator is captain in reply');
  assert.strictEqual(created.res.members[0].ready, false, 'captain is not ready');
  assert.strictEqual(created.res.auto_group, false, 'manual team, not auto-group');

  await new Promise((r) => setTimeout(r, 250));
  const push = gw.sent.find((s) => s.cmd === EGroup.GROUPINFO && s.uid === captain.uid);
  assert.ok(push, 'GROUPINFO push delivered to creator after the reply');
  assert.strictEqual(push.payload.members[0].account_id, captain.uid);
  assert.strictEqual(push.payload.members[0].role, groups.ROLE_CAPTAIN, 'push marks creator as captain');

  // --- 1. team code ---------------------------------------------------------
  const codeRes = await call(EProtocol.GROUP, EGroup.GETGROUPCODE, { group_id: created.res.group_id }, captain, gw);
  assert.strictEqual(codeRes.ret, 0, 'getgroupcode ret 0');
  assert.match(codeRes.res.group_code, /^\d{6}$/, 'six-digit team code issued');
  const again = await call(EProtocol.GROUP, EGroup.GETGROUPCODE, {}, captain, gw);
  assert.strictEqual(again.res.group_code, codeRes.res.group_code, 'team code is stable for the group');

  // --- 2. join with the code ------------------------------------------------
  const joined = await call(EProtocol.GROUP, EGroup.ACCEPT, { group_code: codeRes.res.group_code }, member, gw);
  assert.strictEqual(joined.ret, 0, 'join by code ret 0');
  assert.strictEqual(joined.res.group_id, created.res.group_id, 'joined the captain group');
  const roles = Object.fromEntries(joined.res.members.map((m) => [m.account_id, m.role]));
  assert.strictEqual(roles[captain.uid], groups.ROLE_CAPTAIN, 'captain keeps the crown');
  assert.strictEqual(roles[member.uid], groups.ROLE_MEMBER, 'joiner is a member');

  // A wrong code is rejected rather than joining some other group.
  const stranger = account(10000003, 'Stranger');
  const bad = await call(EProtocol.GROUP, EGroup.ACCEPT, { group_code: '000000' }, stranger, gw);
  assert.notStrictEqual(bad.ret, 0, 'invalid team code rejected');

  console.log('group-code-smoke OK: captain push after CREATE reply, team code issue/stable/join, bad code rejected');
  process.exit(0);
})().catch((e) => {
  console.error('group-code-smoke FAILED:', e && e.stack ? e.stack : e);
  process.exit(1);
});
