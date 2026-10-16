'use strict';

/**
 * Smoke test for Battle Biography ("Biografia de Batalha"):
 * - pregame.js: buildPregameInfo, buildBotPregameInfo, buildMatchPregameList
 * - Verify all fields required by UILoadingPlayerInfoController:
 *     - head_pic, nickname, account_id
 *     - has_elite_pass, badge_id, badge_cnt
 *     - cs_rank, cs_ranking_points, cs_heroic_seasons
 *     - avatar_id (character art)
 *     - prefers (pregame_show_choices, hide_captain_lobby)
 *     - cs_ranking_stats (StatsInfo: wins, kills, mvp_count, etc.)
 *     - battle_tags (BattleTagInfo[]: tag_id, count)
 * - reconnect.js: buildSussNtfObj carries pregame_infos
 * - handlers/_shared.js: buildAccountInfoBasic carries account_prefers
 * - handlers/SetAccountPrefers.js
 */

const assert = require('assert');
const Module = require('module');

// Fallback module hook for standalone smoke test execution
const origRequire = Module.prototype.require;
Module.prototype.require = function (id) {
  if (id === 'winston') {
    return {
      createLogger: () => ({ info() { }, warn() { }, error() { }, debug() { } }),
      format: { combine: () => { }, timestamp: () => { }, printf: () => { }, colorize: () => { }, errors: () => { } },
      transports: { Console: class { } }
    };
  }
  return origRequire.apply(this, arguments);
};

const pregame = require('../src/tcp/pregame');
const reconnect = require('../src/tcp/reconnect');
const { buildAccountInfoBasic } = require('../src/handlers/_shared');
const setAccountPrefersHandler = require('../src/handlers/SetAccountPrefers');

console.log('--- 1. Testing buildPregameInfo with customized account ---');
const customAccount = {
  uid: 10000001,
  nickname: 'BOT',
  elite_pass: 1,
  ep_badge_id: 1001000055,
  ep_badge_count: 750,
  cs_rank: 19, // Mestre / Heroic
  cs_star: 42,
  cs_heroic_seasons: [1, 2, 3, 4],
  hide_my_lobby: false,
  pregame_show_choices: [1, 3, 2], // Wins, Kills, MVPs
  selected_items: {
    avatar_id: 102000008, // Alok
    head_pic: 900000015,
    banner_id: 900000016
  },
  social_info: {
    battle_tag: [1101, 1104, 1109] // DOMINATION, SNIPER, RAMPAGE
  },
  cs_stats: {
    wins: 120,
    kills: 540,
    deaths: 90,
    mvp_count: 65,
    damage: 180000,
    games_played: 150,
    headshots: 210,
    double_kills: 80,
    triple_kills: 30,
    four_kills: 10
  }
};

const info = pregame.buildPregameInfo(customAccount, { matchMode: 6, gameMode: 15 });
assert.strictEqual(info.account_id, 10000001);
assert.strictEqual(info.nickname, 'BOT');
assert.strictEqual(info.head_pic, 900000015);
assert.strictEqual(info.avatar_id, 102000008);
assert.strictEqual(info.has_elite_pass, true);
  assert.strictEqual(info.badge_id, 1001000055);
assert.strictEqual(info.badge_cnt, 750);
assert.strictEqual(info.cs_rank, 19);
assert.strictEqual(info.cs_ranking_points, 42);
assert.deepStrictEqual(info.cs_heroic_seasons, [1, 2, 3, 4]);

// Preferences
assert.deepStrictEqual(info.prefers.pregame_show_choices, [1, 3, 2]);
assert.strictEqual(info.prefers.hide_captain_lobby, false);

// Stats
assert.strictEqual(info.cs_ranking_stats.wins, 120);
assert.strictEqual(info.cs_ranking_stats.kills, 540);
assert.strictEqual(info.cs_ranking_stats.deaths, 90);
assert.strictEqual(info.cs_ranking_stats.mvp_count, 65);
assert.strictEqual(info.cs_ranking_stats.damage, 180000);
assert.strictEqual(info.cs_ranking_stats.games_played, 150);
assert.strictEqual(info.cs_ranking_stats.head_shot_kills, 210);

// Battle tags
assert.strictEqual(info.battle_tags.length, 3);
assert.strictEqual(info.battle_tags[0].tag_id, 1101);
assert.strictEqual(info.battle_tags[1].tag_id, 1104);
assert.strictEqual(info.battle_tags[2].tag_id, 1109);
console.log('✓ buildPregameInfo customized account passed');

console.log('--- 2. Testing buildPregameInfo with default / new account ---');
const defaultAccount = { uid: 20000002 };
const defaultInfo = pregame.buildPregameInfo(defaultAccount, { matchMode: 1, gameMode: 1 });
assert.strictEqual(defaultInfo.account_id, 20000002);
assert.strictEqual(defaultInfo.nickname, 'Player');
assert.strictEqual(defaultInfo.has_elite_pass, true);
assert.strictEqual(defaultInfo.badge_cnt, 999);
assert.deepStrictEqual(defaultInfo.prefers.pregame_show_choices, [1, 2, 3]);
assert.strictEqual(defaultInfo.battle_tags.length, 2);
assert.strictEqual(defaultInfo.battle_tags[0].tag_id, 1101);
assert.strictEqual(defaultInfo.battle_tags[1].tag_id, 1104);
assert(defaultInfo.cs_ranking_stats.wins > 0);
console.log('✓ buildPregameInfo default account passed');

console.log('--- 3. Testing buildBotPregameInfo ---');
const botInfo = pregame.buildBotPregameInfo(900000002, 'BOT');
assert.strictEqual(botInfo.account_id, 900000002);
assert.strictEqual(botInfo.nickname, 'BOT');
assert.strictEqual(botInfo.avatar_id, 101000001); // Adam
assert.strictEqual(botInfo.battle_tags.length, 2);
assert.strictEqual(botInfo.battle_tags[0].tag_id, 1109); // RAMPAGE
assert.strictEqual(botInfo.battle_tags[1].tag_id, 1110); // LEADER
console.log('✓ buildBotPregameInfo passed');

console.log('--- 4. Testing buildMatchPregameList with solo player (bot appended) ---');
const listSolo = pregame.buildMatchPregameList([customAccount], { matchMode: 6, gameMode: 15, addBot: true });
assert.strictEqual(listSolo.length, 2, 'Solo player match must include player + opponent bot card');
assert.strictEqual(listSolo[0].account_id, 10000001);
assert.strictEqual(listSolo[1].account_id, 900000002);
console.log('✓ buildMatchPregameList solo passed');

console.log('--- 5. Testing buildMatchPregameList with multiple players ---');
const secondAccount = { uid: 10000002, nickname: 'Friend2' };
const listMulti = pregame.buildMatchPregameList([customAccount, secondAccount], { matchMode: 6, gameMode: 15, addBot: true });
assert.strictEqual(listMulti.length, 2);
assert.strictEqual(listMulti[0].account_id, 10000001);
assert.strictEqual(listMulti[1].account_id, 10000002);
console.log('✓ buildMatchPregameList multiple players passed');

console.log('--- 6. Testing reconnect buildSussNtfObj carries pregame_infos ---');
const matchData = {
  match_id: 12345,
  server_addr: '127.0.0.1:10100',
  secret: 'secret123',
  prepare_token: 'token123',
  map_id: 1,
  game_mode: 15,
  match_mode: 6,
  pregame_infos: listSolo
};
const suss = reconnect.buildSussNtfObj(matchData);
assert(Array.isArray(suss.pregame_infos), 'suss must contain pregame_infos');
assert.strictEqual(suss.pregame_infos.length, 2);
assert.strictEqual(suss.pregame_infos[0].nickname, 'BOT');
assert.strictEqual(suss.pregame_infos[1].nickname, 'BOT');
console.log('✓ reconnect buildSussNtfObj passed');

console.log('--- 7. Testing buildAccountInfoBasic carries account_prefers ---');
const basic = buildAccountInfoBasic(customAccount);
assert(basic.account_prefers, 'AccountInfoBasic must have account_prefers');
assert.deepStrictEqual(basic.account_prefers.pregame_show_choices, [1, 3, 2]);
assert.strictEqual(basic.account_prefers.hide_my_lobby, false);
console.log('✓ buildAccountInfoBasic account_prefers passed');

console.log('--- 8. Testing SetAccountPrefers handler ---');
const playerDoc = { uid: 30000003 };
let saved = false;
const fakeCtx = {
  account: playerDoc,
  logger: { info() { }, warn() { }, error() { } },
  savePlayer() { saved = true; }
};
const res = setAccountPrefersHandler.handler({
  hide_my_lobby: true,
  pregame_show_choices: [3, 4, 8]
}, fakeCtx);
assert.strictEqual(playerDoc.hide_my_lobby, true);
assert.deepStrictEqual(playerDoc.pregame_show_choices, [3, 4, 8]);
assert.strictEqual(saved, true);
console.log('✓ SetAccountPrefers handler passed');

console.log('\n=======================================');
console.log(' ALL BATTLE BIOGRAPHY TESTS PASSED! ✓');
console.log('=======================================');
