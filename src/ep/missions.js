'use strict';

// Elite Pass mission definitions for the private server.
// Progress is counted ONLY for CS matches: normal CS, ranked CS and custom rooms.
// Training (game_mode=23) and Battle Royale are deliberately excluded.
const EP_MISSION_REWARD_GEMS = 50000;
const EP_EVENT_ID = 44;

const CONDITION = Object.freeze({
  KILL: 3,
  HP_PKG: 11,
  MATCH: 14,
  WIN: 16,
  MATCH_TIME: 18,
  ICE_WALL: 41
});

const EP_MISSIONS = Object.freeze([
  { id: 1, condition: CONDITION.MATCH, target: 1, key: 'matches', daily: true },
  { id: 2, condition: CONDITION.MATCH_TIME, target: 10, key: 'play_minutes', daily: false },
  { id: 3, condition: CONDITION.HP_PKG, target: 3, key: 'medkits', daily: false },
  { id: 4, condition: CONDITION.ICE_WALL, target: 2, key: 'gloo_walls', daily: false },
  { id: 5, condition: CONDITION.MATCH_TIME, target: 40, key: 'play_minutes', daily: false },
  { id: 6, condition: CONDITION.KILL, target: 10, key: 'kills', daily: false },
  { id: 7, condition: CONDITION.WIN, target: 5, key: 'wins', daily: false }
]);

function isEligibleMatch(mode) {
  if (!mode) return false;
  const gm = Number(mode.game_mode || 0);
  const mm = Number(mode.match_mode || 0);
  // 15/1 = ordinary CS, 15/6 = ranked CS, 15/3 = custom room.
  return gm === 15 && (mm === 1 || mm === 3 || mm === 6);
}

function ensureState(account) {
  if (!account.ep_challenges || typeof account.ep_challenges !== 'object') account.ep_challenges = {};
  const now = Math.floor(Date.now() / 1000);
  for (const mission of EP_MISSIONS) {
    const old = account.ep_challenges[mission.id] && typeof account.ep_challenges[mission.id] === 'object'
      ? account.ep_challenges[mission.id] : {};
    const current = Math.max(0, Math.min(mission.target, Number(old.current || 0)));
    const status = old.status === 2 ? 2 : (current >= mission.target ? 1 : 0);
    account.ep_challenges[mission.id] = {
      current,
      target: mission.target,
      status,
      update_time: Number(old.update_time || now)
    };
  }
  return account.ep_challenges;
}

function applyProgress(account, progress) {
  const state = ensureState(account);
  const changed = [];
  for (const mission of EP_MISSIONS) {
    const item = state[mission.id];
    if (item.status === 2) continue;
    const add = Math.max(0, Number(progress && progress[mission.key] || 0));
    if (!add) continue;
    const before = item.current;
    item.current = Math.min(mission.target, item.current + add);
    item.status = item.current >= mission.target ? 1 : 0;
    item.update_time = Math.floor(Date.now() / 1000);
    if (item.current !== before) changed.push(mission.id);
  }
  return changed;
}

module.exports = {
  EP_MISSION_REWARD_GEMS,
  EP_EVENT_ID,
  CONDITION,
  EP_MISSIONS,
  isEligibleMatch,
  ensureState,
  applyProgress
};
