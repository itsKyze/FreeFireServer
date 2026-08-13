'use strict';

/**
 * Lobby Group / Team Manager for Duo and Squad modes.
 *
 * Handles creation, modification, inviting, joining, leaving, ready states,
 * and broadcasting for lobby teams (EProtocol.GROUP = 5).
 */

const logger = require('../logger');
const { EProtocol, EGroup } = require('./protocol');

// In-memory group stores (keyed by group_id and account_id)
const groupsMap = new Map();       // groupId -> Group
const playerGroupMap = new Map();  // accountId -> groupId

let groupCounter = 100000;

function nextGroupId() {
  groupCounter += 1;
  return Number(`${Date.now().toString().slice(-6)}${groupCounter}`);
}

function buildGroupMemberInfo(account, role = 2, ready = false) {
  const sel = account.selected_items || {};
  const uid = Number(account.uid || account.account_id || 0);
  return {
    account_id: uid,
    nickname: account.nickname || 'Player',
    region: account.region || 'DEFAULT',
    join_time: Math.floor(Date.now() / 1000),
    level: account.level || 1,
    avatar_id: sel.avatar_id || 101000001,
    skin_color: sel.skin_color || 0,
    clothes: Array.isArray(sel.clothes) ? sel.clothes : [],
    ready: !!ready,
    rank: account.rank || 0,
    ranking_points: account.ranking_points || 0,
    banner_id: sel.banner_id || 0,
    head_pic: sel.head_pic || 0,
    role: role, // 1 = CAPTAIN, 2 = MEMBER
    shows: Array.isArray(sel.shows) ? sel.shows : [],
    cs_rank: account.cs_rank || 0,
    cs_ranking_points: account.cs_ranking_points || 0,
    available_maps: [1, 2, 3]
  };
}

function toGroupInfo(group) {
  if (!group) return null;
  return {
    group_id: String(group.group_id),
    region: group.region || 'DEFAULT',
    auto_group: group.auto_group !== false,
    group_mode: Number(group.group_mode != null ? group.group_mode : 1),
    game_mode: Number(group.game_mode != null ? group.game_mode : 1),
    match_mode: Number(group.match_mode != null ? group.match_mode : 1),
    map_ids: Array.isArray(group.map_ids) && group.map_ids.length ? group.map_ids : [1],
    difficulty: Number(group.difficulty || 0),
    is_public: group.is_public !== false,
    members: group.members.map((m) => buildGroupMemberInfo(m.account, m.role, m.ready))
  };
}

function broadcastGroupInfo(group, gateway, exceptUid = null) {
  if (!group || !gateway) return;
  const info = toGroupInfo(group);
  for (const m of group.members) {
    const uid = Number(m.account.uid || m.account.account_id);
    if (exceptUid && Number(exceptUid) === uid) continue;
    try {
      gateway.notify(uid, EProtocol.GROUP, EGroup.GROUPINFO, 'tcp.GroupInfo', info);
    } catch (e) {
      logger.warn(`[group] broadcast error to uid=${uid}: ${e.message}`);
    }
  }
}

function leaveExistingGroup(accountId, gateway) {
  const uid = Number(accountId);
  const groupId = playerGroupMap.get(uid);
  if (!groupId) return;

  const group = groupsMap.get(groupId);
  playerGroupMap.delete(uid);

  if (!group) return;

  group.members = group.members.filter((m) => Number(m.account.uid || m.account.account_id) !== uid);

  if (group.members.length === 0) {
    groupsMap.delete(groupId);
    logger.info(`[group] deleted empty group id=${groupId}`);
  } else {
    // If the host left, assign new host (captain role = 1)
    if (Number(group.host_id) === uid) {
      group.members[0].role = 1;
      group.host_id = Number(group.members[0].account.uid || group.members[0].account.account_id);
    }
    broadcastGroupInfo(group, gateway);
  }
}

function create(account, reqObj = {}) {
  const uid = Number(account.uid || account.account_id);
  leaveExistingGroup(uid);

  const groupId = nextGroupId();
  const group = {
    group_id: groupId,
    host_id: uid,
    group_mode: reqObj.group_mode != null ? Number(reqObj.group_mode) : 1, // 1=Duo, 3=Squad
    game_mode: reqObj.game_mode != null ? Number(reqObj.game_mode) : 1,
    match_mode: reqObj.match_mode != null ? Number(reqObj.match_mode) : 1,
    map_ids: Array.isArray(reqObj.map_ids) && reqObj.map_ids.length ? reqObj.map_ids : [1],
    difficulty: reqObj.difficulty != null ? Number(reqObj.difficulty) : 0,
    is_public: true,
    auto_group: true,
    region: account.region || 'DEFAULT',
    members: [
      { account, role: 1, ready: true } // Host is captain (role=1)
    ]
  };

  groupsMap.set(groupId, group);
  playerGroupMap.set(uid, groupId);

  logger.info(`[group] CREATE id=${groupId} uid=${uid} mode=${group.group_mode} game_mode=${group.game_mode}`);
  return toGroupInfo(group);
}

function change(account, reqObj = {}, gateway) {
  const uid = Number(account.uid || account.account_id);
  let groupId = playerGroupMap.get(uid);
  let group = groupId ? groupsMap.get(groupId) : null;

  if (!group) {
    return create(account, reqObj);
  }

  if (reqObj.group_mode != null) group.group_mode = Number(reqObj.group_mode);
  if (reqObj.game_mode != null) group.game_mode = Number(reqObj.game_mode);
  if (Array.isArray(reqObj.map_ids) && reqObj.map_ids.length) group.map_ids = reqObj.map_ids;
  if (reqObj.match_mode != null) group.match_mode = Number(reqObj.match_mode);
  if (reqObj.difficulty != null) group.difficulty = Number(reqObj.difficulty);

  logger.info(`[group] CHANGE id=${group.group_id} uid=${uid} mode=${group.group_mode} game_mode=${group.game_mode}`);
  broadcastGroupInfo(group, gateway);
  return toGroupInfo(group);
}

function getGroupForAccount(accountId) {
  const uid = Number(accountId);
  const groupId = playerGroupMap.get(uid);
  return groupId ? groupsMap.get(groupId) : null;
}

function leave(account, gateway) {
  const uid = Number(account.uid || account.account_id);
  const group = getGroupForAccount(uid);
  leaveExistingGroup(uid, gateway);
  return group ? toGroupInfo(group) : null;
}

function setReady(account, ready, gateway) {
  const uid = Number(account.uid || account.account_id);
  const group = getGroupForAccount(uid);
  if (!group) return null;

  const member = group.members.find((m) => Number(m.account.uid || m.account.account_id) === uid);
  if (member) {
    member.ready = !!ready;
    logger.info(`[group] READY id=${group.group_id} uid=${uid} ready=${member.ready}`);
    broadcastGroupInfo(group, gateway);
  }
  return toGroupInfo(group);
}

function invite(account, inviteeId, gateway) {
  const uid = Number(account.uid || account.account_id);
  let group = getGroupForAccount(uid);
  if (!group) {
    create(account, { group_mode: 1 });
    group = getGroupForAccount(uid);
  }

  const inviterInfo = buildGroupMemberInfo(account, 1, true);
  const inviteNtf = {
    group_id: String(group.group_id),
    inviter_info: inviterInfo,
    map_ids: group.map_ids,
    game_mode: group.game_mode,
    group_mode: group.group_mode,
    match_mode: group.match_mode
  };

  const targetUid = Number(inviteeId);
  logger.info(`[group] INVITE group=${group.group_id} from uid=${uid} to uid=${targetUid}`);
  if (gateway) {
    gateway.notify(targetUid, EProtocol.GROUP, EGroup.INVITE_NTF, 'tcp.GroupInviteNtf', inviteNtf);
  }
  return toGroupInfo(group);
}

function join(account, groupId, gateway) {
  const uid = Number(account.uid || account.account_id);
  const targetId = Number(groupId);
  const group = groupsMap.get(targetId);

  if (!group) {
    logger.warn(`[group] JOIN failed: group ${targetId} not found`);
    return null;
  }

  leaveExistingGroup(uid);

  const existingIdx = group.members.findIndex((m) => Number(m.account.uid || m.account.account_id) === uid);
  if (existingIdx >= 0) {
    group.members[existingIdx] = { account, role: 2, ready: false };
  } else {
    group.members.push({ account, role: 2, ready: false });
  }
  playerGroupMap.set(uid, targetId);

  logger.info(`[group] JOIN id=${targetId} uid=${uid} (members=${group.members.length})`);
  broadcastGroupInfo(group, gateway);
  return toGroupInfo(group);
}

module.exports = {
  create,
  change,
  leave,
  setReady,
  invite,
  join,
  getGroupForAccount,
  toGroupInfo
};
