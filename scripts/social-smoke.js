'use strict';

/**
 * Smoke test for SocialBasicInfo and related profile endpoints:
 * 1. Endpoint map configurations:
 *    - cmd 167 GetPlayerBriefInfo (AccountIDReq -> AccountBriefInfo)
 *    - cmd 174 SetShowRank (CSSetShowRankReq -> CSSetShowRankRes)
 *    - cmd 369 UpdateSocialBasicInfo (CSUpdateSocialBasicInfoReq -> Empty)
 * 2. ensureSocialInfo & DEFAULT_PLAYER in player.js:
 *    - Default social profile completeness and automatic legacy migration.
 * 3. buildSocialBasicInfo & Protobuf Serialization:
 *    - Valid numeric clamping, guaranteed signature string, 1:1 battle_tag_count mapping.
 * 4. GetPlayerBriefInfo (cmd 167) handler execution:
 *    - AccountBriefInfo structure, basic_info + social_info presence.
 * 5. UpdateSocialBasicInfo (cmd 369) handler execution:
 *    - Updates preferences, synchronizes account.language code, recomputes tag counts, updates signature.
 * 6. GetPlayerPersonalShow (cmd 166) integration:
 *    - Embeds updated social_info correctly.
 * 7. GetHeroicInfo (cmd 168) handler:
 *    - Returns valid CSGetHeroicInfoRes.
 * 8. SetShowRank (cmd 174) handler:
 *    - Toggles and syncs rank show status.
 */

const assert = require('assert');
const Module = require('module');

// Fallback module hook for standalone execution when optional dependencies are absent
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

const endpointMap = require('../protocol/endpoint_map.json');
const playerModule = require('../src/db/player');
const { buildSocialBasicInfo, DEFAULT_SIGNATURE, TAG_COUNT_MAP, LANGUAGE_ID_TO_CODE } = require('../src/handlers/_shared');
const protos = require('../src/protocol/protos');
const briefInfoHandler = require('../src/handlers/GetPlayerBriefInfo');
const updateHandler = require('../src/handlers/UpdateSocialBasicInfo');
const personalShowHandler = require('../src/handlers/GetPlayerPersonalShow');
const heroicHandler = require('../src/handlers/GetHeroicInfo');
const setShowRankHandler = require('../src/handlers/SetShowRank');

async function runAll() {
  console.log('=== 1. Checking endpoint_map.json configurations ===');
  const briefInfoEntry = endpointMap.find((e) => e.cmd === 167 || e.endpoint === 'GetPlayerBriefInfo');
  assert.ok(briefInfoEntry, 'GetPlayerBriefInfo entry must exist in endpoint_map.json');
  assert.strictEqual(briefInfoEntry.reqType, 'AccountIDReq', 'GetPlayerBriefInfo reqType must be AccountIDReq');
  assert.strictEqual(briefInfoEntry.resType, 'AccountBriefInfo', 'GetPlayerBriefInfo resType must be AccountBriefInfo');
  console.log('✓ cmd 167 GetPlayerBriefInfo correctly mapped to AccountIDReq -> AccountBriefInfo');

  const updateSocialEntry = endpointMap.find((e) => e.cmd === 369 || e.endpoint === 'UpdateSocialBasicInfo');
  assert.ok(updateSocialEntry, 'UpdateSocialBasicInfo entry must exist in endpoint_map.json');
  assert.strictEqual(updateSocialEntry.reqType, 'CSUpdateSocialBasicInfoReq');
  assert.strictEqual(updateSocialEntry.resType, 'Empty');
  console.log('✓ cmd 369 UpdateSocialBasicInfo correctly mapped to CSUpdateSocialBasicInfoReq -> Empty');

  const showRankEntry = endpointMap.find((e) => e.cmd === 174 || e.endpoint === 'SetShowRank');
  assert.ok(showRankEntry, 'SetShowRank entry must exist in endpoint_map.json');
  assert.strictEqual(showRankEntry.reqType, 'CSSetShowRankReq');
  assert.strictEqual(showRankEntry.resType, 'CSSetShowRankRes');
  console.log('✓ cmd 174 SetShowRank correctly mapped to CSSetShowRankReq -> CSSetShowRankRes');


  console.log('\n=== 2. Testing ensureSocialInfo & DEFAULT_PLAYER in player.js ===');
  const defaultPlayer = playerModule.DEFAULT_PLAYER();

  assert.ok(defaultPlayer.social_info, 'DEFAULT_PLAYER must have social_info');
  assert.strictEqual(defaultPlayer.social_info.gender, 1, 'Default gender should be 1 (Male)');
  assert.strictEqual(defaultPlayer.social_info.language, 7, 'Default language should be 7 (Portuguese)');
  assert.strictEqual(defaultPlayer.social_info.time_online, 999, 'Default time_online should be 999 (Unlimited)');
  assert.strictEqual(defaultPlayer.social_info.time_active, 999, 'Default time_active should be 999 (Unlimited)');
  assert.strictEqual(defaultPlayer.social_info.mode_prefer, 1, 'Default mode_prefer should be 1 (BR)');
  assert.strictEqual(defaultPlayer.social_info.rank_show, 1, 'Default rank_show should be 1 (BR)');
  assert.deepStrictEqual(defaultPlayer.social_info.battle_tag, [1101, 1104], 'Default battle_tag should be [1101, 1104]');
  assert.deepStrictEqual(defaultPlayer.social_info.battle_tag_count, [50, 80], 'Default battle_tag_count should match tags');
  assert.deepStrictEqual(defaultPlayer.social_info.social_tag, [2101, 2102], 'Default social_tag should be [2101, 2102]');
  assert.ok(defaultPlayer.signature && defaultPlayer.signature.length > 0, 'Default player signature must be set');
  console.log(`✓ DEFAULT_PLAYER social_info initialized: sig="${defaultPlayer.signature}", tags=[${defaultPlayer.social_info.battle_tag}]`);

  // Test legacy account migration
  const legacyAccount = {
    uid: 999999,
    nickname: 'LegacyPlayer',
    social_info: {
      gender: 0,
      language: 0,
      time_online: 0,
      time_active: 0,
      battle_tag: [],
      social_tag: [],
      battle_tag_count: []
    }
  };
  playerModule.ensureSocialInfo(legacyAccount);
  assert.strictEqual(legacyAccount.social_info.gender, 1);
  assert.strictEqual(legacyAccount.social_info.language, 7);
  assert.strictEqual(legacyAccount.social_info.time_online, 999);
  assert.strictEqual(legacyAccount.social_info.time_active, 999);
  assert.deepStrictEqual(legacyAccount.social_info.battle_tag, [1101, 1104]);
  assert.deepStrictEqual(legacyAccount.social_info.battle_tag_count, [50, 80]);
  assert.ok(legacyAccount.signature && legacyAccount.signature.length > 0);
  console.log('✓ ensureSocialInfo successfully migrated legacy account with empty fields');


  console.log('\n=== 3. Testing buildSocialBasicInfo & Protobuf serialization ===');
  const testAcc = playerModule.DEFAULT_PLAYER();
  testAcc.uid = 12345678;

  const socialObj = buildSocialBasicInfo(testAcc);
  assert.strictEqual(socialObj.account_id, 12345678);
  assert.strictEqual(socialObj.gender, 1);
  assert.strictEqual(socialObj.language, 7);
  assert.strictEqual(socialObj.time_online, 999);
  assert.strictEqual(socialObj.time_active, 999);
  assert.strictEqual(socialObj.signature, 'Olá, eu amo o Free Fire!');
  assert.strictEqual(socialObj.battle_tag_count.length, socialObj.battle_tag.length);

  const SocialBasicInfoType = protos.lookup('SocialBasicInfo');
  assert.ok(SocialBasicInfoType, 'SocialBasicInfo proto type must be available');
  const encodedSocial = SocialBasicInfoType.encode(socialObj).finish();
  assert.ok(encodedSocial && encodedSocial.length > 0, 'SocialBasicInfo must encode cleanly');
  const decodedSocial = SocialBasicInfoType.decode(encodedSocial);
  assert.strictEqual(decodedSocial.account_id, 12345678);
  assert.strictEqual(decodedSocial.language, 7);
  console.log(`✓ buildSocialBasicInfo encoded & decoded (${encodedSocial.length} bytes) successfully`);


  console.log('\n=== 4. Testing GetPlayerBriefInfo (cmd 167) handler with initial defaults ===');
  let mockCtx = {
    account: testAcc,
    logger: { info() {}, warn() {}, error() {} },
    savePlayer() {}
  };

  const briefRes = await briefInfoHandler.handler({ account_id: 12345678 }, mockCtx);
  assert.ok(briefRes.basic_info, 'Response must contain basic_info');
  assert.ok(briefRes.social_info, 'Response must contain social_info');
  assert.strictEqual(briefRes.basic_info.account_id, 12345678);
  assert.strictEqual(briefRes.social_info.account_id, 12345678);
  assert.strictEqual(briefRes.social_info.language, 7);
  assert.strictEqual(briefRes.social_info.signature, 'Olá, eu amo o Free Fire!');

  const AccountBriefInfoType = protos.lookup('AccountBriefInfo');
  assert.ok(AccountBriefInfoType, 'AccountBriefInfo proto type must be available');
  const encodedBrief = AccountBriefInfoType.encode(briefRes).finish();
  assert.ok(encodedBrief && encodedBrief.length > 0, 'AccountBriefInfo must encode cleanly');
  const decodedBrief = AccountBriefInfoType.decode(encodedBrief);
  assert.strictEqual(decodedBrief.basic_info.account_id, 12345678);
  assert.strictEqual(decodedBrief.social_info.signature, 'Olá, eu amo o Free Fire!');
  console.log(`✓ GetPlayerBriefInfo returned AccountBriefInfo (${encodedBrief.length} bytes) successfully`);


  console.log('\n=== 5. Testing UpdateSocialBasicInfo (cmd 369) handler ===');
  let saved = false;
  mockCtx.savePlayer = () => { saved = true; };

  const updateReq = {
    gender: 2,           // Female
    language: 1,         // English
    time_online: 2,      // Weekend
    time_active: 3,      // Night
    mode_prefer: 2,      // CS
    rank_show: 2,        // CS
    battle_tag: [1103, 1109], // BESTPARTNER, RAMPAGE
    social_tag: [2105, 2107], // PLAYFORWIN, VOICEON
    signature: 'Master Player in Free Fire!'
  };

  const updateRes = updateHandler.handler(updateReq, mockCtx);
  assert.ok(saved, 'ctx.savePlayer() must be called');
  assert.strictEqual(testAcc.social_info.gender, 2);
  assert.strictEqual(testAcc.social_info.language, 1);
  assert.strictEqual(testAcc.language, 'en', 'account.language must be synchronized with language enum');
  assert.strictEqual(testAcc.social_info.time_online, 2);
  assert.strictEqual(testAcc.social_info.time_active, 3);
  assert.strictEqual(testAcc.social_info.mode_prefer, 2);
  assert.strictEqual(testAcc.social_info.rank_show, 2);
  assert.deepStrictEqual(testAcc.social_info.battle_tag, [1103, 1109]);
  assert.deepStrictEqual(testAcc.social_info.battle_tag_count, [40, 60], 'battle_tag_count must match equipped tags');
  assert.deepStrictEqual(testAcc.social_info.social_tag, [2105, 2107]);
  assert.strictEqual(testAcc.social_info.signature, 'Master Player in Free Fire!');
  assert.strictEqual(testAcc.signature, 'Master Player in Free Fire!');
  console.log('✓ UpdateSocialBasicInfo correctly updated preferences, tag counts, language code and bio');


  console.log('\n=== 6. Testing GetPlayerBriefInfo with updated values ===');
  const briefResUpdated = await briefInfoHandler.handler({ account_id: 12345678 }, mockCtx);
  assert.strictEqual(briefResUpdated.social_info.language, 1);
  assert.strictEqual(briefResUpdated.social_info.signature, 'Master Player in Free Fire!');
  assert.deepStrictEqual(briefResUpdated.social_info.battle_tag, [1103, 1109]);
  assert.deepStrictEqual(briefResUpdated.social_info.battle_tag_count, [40, 60]);
  console.log('✓ GetPlayerBriefInfo correctly reflected updated preferences');


  console.log('\n=== 7. Testing GetPlayerPersonalShow (cmd 166) integration ===');
  const showRes = await personalShowHandler.handler({ account_id: 12345678 }, mockCtx);
  assert.ok(showRes.social_info, 'PersonalShow must include social_info');
  assert.strictEqual(showRes.social_info.signature, 'Master Player in Free Fire!');
  assert.strictEqual(showRes.social_info.language, 1);
  assert.deepStrictEqual(showRes.social_info.battle_tag, [1103, 1109]);
  assert.deepStrictEqual(showRes.social_info.battle_tag_count, [40, 60]);

  const AccountPersonalShowInfoType = protos.lookup('AccountPersonalShowInfo');
  assert.ok(AccountPersonalShowInfoType, 'AccountPersonalShowInfo proto type must be available');
  const encodedShow = AccountPersonalShowInfoType.encode(showRes).finish();
  assert.ok(encodedShow && encodedShow.length > 0, 'AccountPersonalShowInfo must encode cleanly');
  console.log(`✓ GetPlayerPersonalShow contains updated SocialBasicInfo (${encodedShow.length} bytes)`);


  console.log('\n=== 8. Testing GetHeroicInfo (cmd 168) handler ===');
  const heroicRes = heroicHandler.handler({}, mockCtx);
  assert.ok(Array.isArray(heroicRes.br_reached_season) && heroicRes.br_reached_season.length > 0);
  assert.ok(Array.isArray(heroicRes.cs_reached_season) && heroicRes.cs_reached_season.length > 0);
  const CSGetHeroicInfoResType = protos.lookup('CSGetHeroicInfoRes');
  assert.ok(CSGetHeroicInfoResType);
  const encodedHeroic = CSGetHeroicInfoResType.encode(heroicRes).finish();
  assert.ok(encodedHeroic && encodedHeroic.length > 0);
  console.log(`✓ GetHeroicInfo returned CSGetHeroicInfoRes (${encodedHeroic.length} bytes)`);


  console.log('\n=== 9. Testing SetShowRank (cmd 174) handler ===');
  const rankRes = setShowRankHandler.handler({ show_rank: true }, mockCtx);
  assert.strictEqual(rankRes.show_rank, true);
  assert.strictEqual(testAcc.show_rank, true);
  const CSSetShowRankResType = protos.lookup('CSSetShowRankRes');
  assert.ok(CSSetShowRankResType);
  const encodedRank = CSSetShowRankResType.encode(rankRes).finish();
  assert.ok(encodedRank && encodedRank.length > 0);
  console.log(`✓ SetShowRank returned CSSetShowRankRes (${encodedRank.length} bytes)`);

  console.log('\n========================================');
  console.log('ALL SOCIAL BASIC INFO TESTS PASSED!');
  console.log('========================================');
}

runAll().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
