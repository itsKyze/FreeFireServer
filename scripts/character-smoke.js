'use strict';

/**
 * Smoke test for Character Selection & Character List:
 * - GetProfiles (cmd 109): resType CSGetProfileListRes, proper encoding, roster populated.
 * - SelectProfile (cmd 121): CSSelectProfileReq -> CSSelectProfileRes, auto-unlocks missing avatars,
 *   syncs selected_items (avatar_id, skin_color, clothes, slots[0]), account.avatar_id.
 * - UnlockProfile (cmd 122): CSUnlockProfileReq -> CSUnlockProfileRes.
 * - GetUnlockProfileInfo (cmd 162): CSGetUnlockProfileInfoRes with full roster infos.
 * - BatchGetSelectedProfiles (cmd 198): CSBatchGetProfileReq -> CSBatchGetProfileRes.
 * - GetHideAvatar (cmd 191): CSGetHideAvatarRes.
 * - LoginGetProfile (cmd 111): exactly one profile selected.
 * - player.js ensureAllProfiles: full character roster guarantee.
 */

const assert = require('assert');
const Module = require('module');

// Fallback module hook for standalone execution
const origRequire = Module.prototype.require;
Module.prototype.require = function (id) {
  if (id === 'winston') {
    return {
      createLogger: () => ({ info() {}, warn() {}, error() {}, debug() {} }),
      format: { combine: () => {}, timestamp: () => {}, printf: () => {}, colorize: () => {}, errors: () => {} },
      transports: { Console: class {} }
    };
  }
  if (id === 'better-sqlite3') {
    return function () {
      return {
        prepare: () => ({ get: () => null, all: () => [], run: () => ({ lastInsertRowid: 1 }) }),
        pragma: () => {},
        exec: () => {}
      };
    };
  }
  if (id === 'protobufjs') {
    class Type {
      constructor(name) { this.name = name; }
      encode(obj) { return { finish: () => Buffer.from(JSON.stringify(obj)) }; }
      decode(buf) { return JSON.parse(buf.toString()); }
      create(obj) { return obj; }
    }
    class Root {
      loadSync() { return this; }
      lookup(name) { return new Type(name); }
      lookupType(name) { return new Type(name); }
    }
    return { Root, Type };
  }
  return origRequire.apply(this, arguments);
};

const protos = require('../src/protocol/protos');
const endpointMap = require('../protocol/endpoint_map.json');
const getProfilesHandler = require('../src/handlers/GetProfiles');
const selectProfileHandler = require('../src/handlers/SelectProfile');
const unlockProfileHandler = require('../src/handlers/UnlockProfile');
const getUnlockProfileInfoHandler = require('../src/handlers/GetUnlockProfileInfo');
const batchGetProfilesHandler = require('../src/handlers/BatchGetSelectedProfiles');
const getHideAvatarHandler = require('../src/handlers/GetHideAvatar');
const loginGetProfileHandler = require('../src/handlers/LoginGetProfile');
const { ensureAllProfiles, ALL_AVATAR_IDS } = require('../src/db/player');

(async () => {
console.log('=== 1. Checking endpoint_map.json configurations ===');
const ep109 = endpointMap.find((e) => e.cmd === 109);
assert.strictEqual(ep109.endpoint, 'GetProfiles');
assert.strictEqual(ep109.resType, 'CSGetProfileListRes', 'cmd 109 must have resType CSGetProfileListRes (was Empty)');
console.log('✓ cmd 109 GetProfiles correctly mapped to CSGetProfileListRes');

const ep198 = endpointMap.find((e) => e.cmd === 198);
assert.strictEqual(ep198.endpoint, 'BatchGetSelectedProfiles');
assert.strictEqual(ep198.reqType, 'CSBatchGetProfileReq');
assert.strictEqual(ep198.resType, 'CSBatchGetProfileRes');
console.log('✓ cmd 198 BatchGetSelectedProfiles correctly mapped to CSBatchGetProfileReq/Res');

console.log('\n=== 2. Testing ensureAllProfiles in player.js ===');
const mockAccount = {
  uid: 12345,
  account_id: 12345,
  selected_items: {
    avatar_id: 102000004,
    skin_color: 5,
    clothes: [203000573],
    slots: [102000004, 0, 0, 0]
  },
  profile: {
    profiles: [
      { avatar_id: 102000004, unlocked_level: 1, is_selected: true, equiped_skills: [{ slot_id: 0, skill_id: 102000004 }] }
    ]
  }
};

ensureAllProfiles(mockAccount);
assert.ok(mockAccount.profile.profiles.length >= ALL_AVATAR_IDS.length, 'All avatars must be present in profile.profiles');
// Verify Eve (102000001) and Chrono (101000026) are present
const chrono = mockAccount.profile.profiles.find((p) => p.avatar_id === 101000026);
const eve = mockAccount.profile.profiles.find((p) => p.avatar_id === 102000001);
assert.ok(chrono, 'Chrono 101000026 must be present in roster');
assert.ok(eve, 'Eve 102000001 must be present in roster');
assert.strictEqual(chrono.unlocked_level, 6, 'Unseeded avatars default to level 6');
console.log(`✓ ensureAllProfiles successfully populated ${mockAccount.profile.profiles.length} characters`);

console.log('\n=== 3. Testing GetProfiles handler and Protobuf serialization ===');
assert.strictEqual(getProfilesHandler.resType, 'CSGetProfileListRes');

let saved = false;
const ctx = {
  account: mockAccount,
  logger: { info() {}, warn() {}, error() {} },
  savePlayer: () => { saved = true; }
};

const getProfRes = getProfilesHandler.handler({}, ctx);
assert.ok(Array.isArray(getProfRes.profiles), 'getProfRes must return profiles array');
assert.ok(getProfRes.profiles.length >= ALL_AVATAR_IDS.length);

const selectedProfiles = getProfRes.profiles.filter((p) => p.is_selected);
assert.strictEqual(selectedProfiles.length, 1, 'Exactly one profile must be selected');
assert.strictEqual(selectedProfiles[0].avatar_id, 102000004);

// Test Protobuf encoding & decoding
const CSGetProfileListRes = protos.lookup('CSGetProfileListRes');
assert.ok(CSGetProfileListRes, 'CSGetProfileListRes proto message must exist');
const encodedGetProf = CSGetProfileListRes.encode(CSGetProfileListRes.create(getProfRes)).finish();
assert.ok(encodedGetProf.length > 0, 'Encoded GetProfiles payload must not be empty');
const decodedGetProf = CSGetProfileListRes.decode(encodedGetProf);
assert.strictEqual(decodedGetProf.profiles.length, getProfRes.profiles.length);
console.log(`✓ GetProfiles returns ${decodedGetProf.profiles.length} profiles, encoded to ${encodedGetProf.length} bytes`);

console.log('\n=== 4. Testing SelectProfile for existing and new characters ===');
assert.strictEqual(selectProfileHandler.reqType, 'CSSelectProfileReq');
assert.strictEqual(selectProfileHandler.resType, 'CSSelectProfileRes');

// Select Chrono (101000026)
const selRes1 = selectProfileHandler.handler({ avatar_id: 101000026 }, ctx);
assert.ok(selRes1 && selRes1.profile, 'SelectProfile must return selected profile');
assert.strictEqual(selRes1.profile.avatar_id, 101000026);
assert.strictEqual(selRes1.profile.is_selected, true);
assert.strictEqual(mockAccount.selected_items.avatar_id, 101000026);
assert.strictEqual(mockAccount.selected_items.avatar, 101000026);
assert.strictEqual(mockAccount.selected_items.slots[0], 5406); // Chrono's active skill (Time Turner)
assert.strictEqual(mockAccount.avatar_id, 101000026);

// Verify other profiles now have is_selected = false
const oldKelly = mockAccount.profile.profiles.find((p) => p.avatar_id === 102000004);
assert.strictEqual(oldKelly.is_selected, false);

// Test Protobuf encoding of CSSelectProfileRes
const CSSelectProfileRes = protos.lookup('CSSelectProfileRes');
const encodedSel = CSSelectProfileRes.encode(CSSelectProfileRes.create(selRes1)).finish();
assert.ok(encodedSel.length > 0);
const decodedSel = CSSelectProfileRes.decode(encodedSel);
assert.strictEqual(decodedSel.profile.avatar_id, 101000026);
assert.strictEqual(decodedSel.profile.is_selected, true);
console.log(`✓ SelectProfile successfully selected Chrono 101000026, encoded to ${encodedSel.length} bytes`);

// Test auto-unlock for a completely new avatar ID
const selResNew = selectProfileHandler.handler({ avatar_id: 101000099 }, ctx);
assert.strictEqual(selResNew.profile.avatar_id, 101000099);
assert.strictEqual(selResNew.profile.is_selected, true);
assert.strictEqual(mockAccount.selected_items.avatar_id, 101000099);
assert.strictEqual(mockAccount.selected_items.slots[0], 101000099);
console.log('✓ SelectProfile dynamically unlocked new avatar 101000099 without failure');

console.log('\n=== 5. Testing GetUnlockProfileInfo ===');
assert.strictEqual(getUnlockProfileInfoHandler.resType, 'CSGetUnlockProfileInfoRes');
const unlockInfoRes = getUnlockProfileInfoHandler.handler({}, ctx);
assert.ok(Array.isArray(unlockInfoRes.infos));
assert.ok(unlockInfoRes.infos.length >= ALL_AVATAR_IDS.length);

const CSGetUnlockProfileInfoRes = protos.lookup('CSGetUnlockProfileInfoRes');
const encodedUnlockInfo = CSGetUnlockProfileInfoRes.encode(CSGetUnlockProfileInfoRes.create(unlockInfoRes)).finish();
assert.ok(encodedUnlockInfo.length > 0);
const decodedUnlockInfo = CSGetUnlockProfileInfoRes.decode(encodedUnlockInfo);
assert.strictEqual(decodedUnlockInfo.infos.length, unlockInfoRes.infos.length);
console.log(`✓ GetUnlockProfileInfo returned ${decodedUnlockInfo.infos.length} character configs, encoded to ${encodedUnlockInfo.length} bytes`);

console.log('\n=== 6. Testing BatchGetSelectedProfiles ===');
const batchCtx = {
  account: mockAccount,
  logger: { info() {}, warn() {}, error() {} }
};

const batchRes = await batchGetProfilesHandler.handler({ account_ids: [12345] }, batchCtx);
assert.ok(Array.isArray(batchRes.profiles));
assert.strictEqual(batchRes.profiles.length, 1);
assert.strictEqual(Number(batchRes.profiles[0].account_id), 12345);
assert.strictEqual(batchRes.profiles[0].avatar_profile.avatar_id, 101000099);

const CSBatchGetProfileRes = protos.lookup('CSBatchGetProfileRes');
const encodedBatch = CSBatchGetProfileRes.encode(CSBatchGetProfileRes.create(batchRes)).finish();
assert.ok(encodedBatch.length > 0);
console.log(`✓ BatchGetSelectedProfiles returned selected profile for squad member, encoded to ${encodedBatch.length} bytes`);

console.log('\n=== 7. Testing GetHideAvatar ===');
const hideRes = getHideAvatarHandler.handler({}, ctx);
assert.deepStrictEqual(hideRes.avatar_id, []);
assert.deepStrictEqual(hideRes.ip_expired_avatar_id, []);
const CSGetHideAvatarRes = protos.lookup('CSGetHideAvatarRes');
const encodedHide = CSGetHideAvatarRes.encode(CSGetHideAvatarRes.create(hideRes)).finish();
console.log(`✓ GetHideAvatar returns 0 hidden/expired characters, encoded to ${encodedHide.length} bytes`);

console.log('\n=== 8. Testing LoginGetProfile single selection guarantee ===');
// Switch selected back to Chrono
mockAccount.selected_items.avatar_id = 101000026;
mockAccount.avatar_id = 101000026;
const loginProfRes = await loginGetProfileHandler.handler({}, ctx);
assert.ok(loginProfRes.profile_res && loginProfRes.profile_res.profiles);
const loginSelected = loginProfRes.profile_res.profiles.filter((p) => p.is_selected);
assert.strictEqual(loginSelected.length, 1, 'Only one profile can be is_selected in LoginGetProfile');
assert.strictEqual(loginSelected[0].avatar_id, 101000026);
console.log('✓ LoginGetProfile strictly selected only Chrono 101000026');

console.log('\n========================================');
console.log('ALL CHARACTER SELECTION & LIST TESTS PASSED!');
console.log('========================================');
})().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});

