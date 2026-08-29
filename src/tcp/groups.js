'use strict';

/**
 * Lobby Group / Team Manager for Duo, Squad, and Custom lobby modes.
 *
 * Handles creation, mode modification, invitations, acceptance, join requests,
 * team codes (Fast Team), emote broadcasting, ready states, matchmaking dispatch,
 * and member synchronization for lobby teams (EProtocol.GROUP = 5).
 */

const logger = require('../logger');
const { EProtocol, EGroup, EGroupErr } = require('./protocol');

// GroupMemberInfo.role (field 14).
// MemberType enum from COW.proto:5665 / proto.proto:8036 / client IL2CPP:
//   MemberType_NONE          = 0
//   MemberType_NORMAL_MEMBER = 1  (Member: shows READY button)
//   MemberType_CAPTAIN       = 2  (Captain: shows CROWN + START button, unlocks mode selection)
const ROLE_CAPTAIN = 2;
const ROLE_MEMBER = 1;

// In-memory group stores (keyed by group_id, account_id, and team code)
const groupsMap = new Map();       // groupId (number) -> Group
const playerGroupMap = new Map();  // accountId (number) -> groupId (number)
const groupCodeMap = new Map();    // groupCode (string) -> groupId (number)

let groupCounter = 10000;

function nextGroupId() {
  groupCounter += 1;
  if (groupCounter > 999999) groupCounter = 10000;
  return groupCounter;
}

function maxMembersForMode(groupMode) {
  const mode = Number(groupMode);
  switch (mode) {
    case 0: return 1;  // SOLO
    case 1: return 2;  // DUO
    case 2: return 3;  // TRIPLE
    case 3: return 4;  // QUAD / SQUAD
    case 4: return 5;  // PENTA
    case 5: return 6;  // HEXA
    case 7: return 8;  // OCTA
    case 11: return 12; // DOZEN
    default: return 4;
  }
}

function generateGroupCode(group) {
  if (!group) return '';
  if (group.group_code && groupCodeMap.has(group.group_code)) {
    return group.group_code;
  }

  let code;
  let attempts = 0;
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
    attempts += 1;
  } while (groupCodeMap.has(code) && attempts < 100);

  if (group.group_code) {
    groupCodeMap.delete(group.group_code);
  }

  group.group_code = code;
  groupCodeMap.set(code, group.group_id);
  logger.info(`[group] GENERATE_CODE group=${group.group_id} code=${code}`);
  return code;
}

function getGroupByCode(code) {
  if (!code) return null;
  const clean = String(code).trim();
  const gid = groupCodeMap.get(clean);
  if (gid && groupsMap.has(gid)) return groupsMap.get(gid);

  // Fallback scan
  for (const g of groupsMap.values()) {
    if (g.group_code && g.group_code.trim() === clean) {
      groupCodeMap.set(clean, g.group_id);
      return g;
    }
  }
  return null;
}

function buildGroupMemberInfo(account, role = ROLE_MEMBER, ready = false) {
  const sel = (account && account.selected_items) || {};
  const uid = Number((account && (account.uid || account.account_id)) || 0);
  const nickname = (account && account.nickname) || 'Player';
  const region = (account && account.region) || 'DEFAULT';

  // Pet information if equipped
  const petInfo = account && account.pet ? {
    id: Number(account.pet.id || account.pet_id || 0),
    name: String(account.pet.name || account.pet_name || ''),
    level: Number(account.pet.level || account.pet_level || 1),
    skin_id: Number(account.pet.skin_id || account.pet_skin_id || 0)
  } : {
    id: 0,
    name: '',
    level: 1,
    skin_id: 0
  };

  const avatarId = Number((account && (account.avatar_id || sel.avatar_id)) || 102000015);
  const skinColor = Number((account && (account.skin_color || sel.skin_color)) || 0);
  const bannerId = Number((account && (account.banner_id || sel.banner_id)) || 0);
  const headPic = Number((account && (account.head_pic || sel.head_pic)) || 0);
  const clothes = Array.isArray(account && account.clothes) && account.clothes.length
    ? account.clothes.slice()
    : (Array.isArray(sel.clothes) ? sel.clothes.slice() : []);
  const shows = Array.isArray(account && account.shows) && account.shows.length
    ? account.shows.slice()
    : (Array.isArray(sel.shows) ? sel.shows.slice() : []);

  const isCaptain = Number(role) === ROLE_CAPTAIN;

  return {
    account_id: uid,
    nickname,
    region,
    join_time: Math.floor(Date.now() / 1000),
    level: Math.max(Number((account && account.level) || 1), 25),
    avatar_id: avatarId,
    skin_color: skinColor,
    clothes,
    ready: isCaptain ? false : !!ready,
    rank: Number((account && account.rank) || 21),
    ranking_points: Number((account && account.ranking_points) || 3200),
    banner_id: bannerId,
    head_pic: headPic,
    role: isCaptain ? ROLE_CAPTAIN : ROLE_MEMBER,
    shows,
    pet_info: petInfo,
    pve_weapon_id: 0,
    available_maps: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 15, 18, 19],
    cs_rank: Number((account && account.cs_rank) || 21),
    cs_ranking_points: Number((account && account.cs_ranking_points) || 3200),
    pin_id: Number((account && (account.pin_id || sel.pin_id)) || 0),
    is_cs_ranking_ban: false,
    intimacy_relations: [],
    using_version: 0,
    is_emulator: false,
    game_bag_show: 0,
    peak_rank_pos: 1,
    cs_peak_rank_pos: 1,
    periodic_rank: 0,
    periodic_ranking_points: 0
  };
}

function toGroupInfo(group) {
  if (!group) return null;

  // Ensure host_id is set and valid — default to first member if missing
  let hostUid = Number(group.host_id || 0);
  if (!hostUid && group.members.length > 0) {
    hostUid = Number(group.members[0].account.uid || group.members[0].account.account_id || 0);
    group.host_id = hostUid; // Update stored host_id
  }

  // Find host member and other members
  let hostMember = null;
  const otherMembers = [];

  for (const m of group.members) {
    const mUid = Number(m.account.uid || m.account.account_id);
    if (mUid === hostUid && mUid !== 0) {  // Ensure mUid is valid (not 0)
      hostMember = m;
    } else {
      otherMembers.push(m);
    }
  }

  // Fallback: if host not found AND we have members, promote first member as host
  if (!hostMember && group.members.length > 0) {
    hostMember = group.members[0];
    group.host_id = Number(hostMember.account.uid || hostMember.account.account_id);
    // Re-sort: move hostMember to first position in members array
    group.members = [hostMember, ...group.members.slice(1).filter(m => m !== hostMember)];
  }

  const membersList = [];
  if (hostMember) {
    hostMember.role = ROLE_CAPTAIN;
    // The host is idle until GROUP/START is requested.  `ready=true` means an
    // active search and renders CANCEL, so it must remain false here.
    hostMember.ready = false;
    membersList.push(buildGroupMemberInfo(hostMember.account, ROLE_CAPTAIN, false));
  }
  for (const m of otherMembers) {
    m.role = ROLE_MEMBER;
    membersList.push(buildGroupMemberInfo(m.account, ROLE_MEMBER, !!m.ready));
  }

  // DIAGNOSTIC: the exact leadership signal put on the wire. The captain signal the
  // client reads is GroupMemberInfo.role (field 14, INSIDE `members`): 2=Captain,
  // 1=Member. host_id logged below is an internal server value only — GroupInfo has
  // no host_id field on the client, so it is NOT serialized. If the creator's row
  // shows role=2 yet the client still renders a member (READY, no crown), the defect
  // is delivery/timing, not this payload.
  logger.info(
    `[group][EMIT] gid=${Number(group.group_id)} host_id=${Number(hostUid) || 0} ` +
    `auto_group=${Boolean(group.auto_group)} members=[` +
    membersList.map((mm) => `${mm.account_id}:role=${mm.role}:ready=${mm.ready}`).join(', ') +
    `]`
  );

  return {
    group_id: Number(group.group_id),
    region: group.region || 'DEFAULT',
    // NOTE: GroupInfo has NO host_id/owner/leader field on the wire — the client's
    // compiled proto (dump.cs) has 20 fields with `members` at tag 5 and no host id.
    // Captaincy is carried by GroupMemberInfo.role=2 inside the `members` list below.
    // `group.host_id` remains an internal server-side property (captain checks,
    // reassign-on-leave) and is deliberately NOT serialized here — emitting it as a
    // phantom field 5 is exactly what shifted `members` off its tag and broke the crown.
    auto_group: Boolean(group.auto_group),
    group_mode: Number(group.group_mode != null ? group.group_mode : 3),
    game_mode: Number(group.game_mode != null ? group.game_mode : 1),
    match_mode: Number(group.match_mode != null ? group.match_mode : 1),
    map_ids: Array.isArray(group.map_ids) && group.map_ids.length ? group.map_ids : [1],
    difficulty: Number(group.difficulty || 0),
    group_code: String(group.group_code || ''),
    ranking_match_type: (Number(group.match_mode) === 2 || Number(group.match_mode) === 6) ? 1 : 0,
    is_public: group.is_public !== false,
    secret_code: String(group.secret_code || ''),
    required_rank: Number(group.required_rank || 0),
    group_tag: String(group.group_tag || ''),
    voice_id: Number(group.group_id) || 0,
    workshop_code: String(group.workshop_code || ''),
    workshop_name: String(group.workshop_name || ''),
    hide_captain_lobby: false,
    members: membersList
  };
  // NOTE: voice_id above was hardcoded to 0 for every team — with GetAgoraToken.js
  // now issuing real per-channel tokens, the client needs a per-team channel name.
  // We reuse group_id as the Agora channel name via the "voice_id" field so each
  // team gets its own isolated voice channel instead of colliding on a shared "0".
}

// NOTE: broadcastGroupInfo() and broadcastToGroup() are defined once, lower in
// this file (near module.exports). Earlier duplicate definitions used to live
// here; in JS the later declaration wins, so the duplicates were dead code and
// were removed to prevent a future edit from silently diverging the two copies.

function leaveExistingGroup(accountId, gateway) {
  const uid = Number(accountId);
  const groupId = playerGroupMap.get(uid);
  if (!groupId) return;

  const group = groupsMap.get(groupId);
  playerGroupMap.delete(uid);

  if (!group) return;

  group.members = group.members.filter((m) => Number(m.account.uid || m.account.account_id) !== uid);

  if (group.members.length === 0) {
    if (group.group_code) {
      groupCodeMap.delete(group.group_code);
    }
    groupsMap.delete(groupId);
    logger.info(`[group] deleted empty group id=${groupId}`);
  } else {
    // If the captain left, reassign captain role (2) to the next member
    if (Number(group.host_id) === uid) {
      group.members[0].role = ROLE_CAPTAIN;
      group.members[0].ready = false;
      group.host_id = Number(group.members[0].account.uid || group.members[0].account.account_id);
      logger.info(`[group] new captain for id=${groupId} is uid=${group.host_id}`);
    }
    const updatedInfo = toGroupInfo(group);
    broadcastToGroup(group, gateway, EGroup.LEAVE_NTF, 'tcp.GroupLeaveNtf', {
      leaver_id: uid,
      reason: 0,
      group_info: updatedInfo
    });
    broadcastGroupInfo(group, gateway);
  }
}

function nextGroupCode(groupId) {
  const base = 1000000 + (Number(groupId || 10000) % 900000);
  return String(base);
}

function create(account, reqObj = {}, gateway) {
  const uid = Number(account.uid || account.account_id);
  // Leave any existing group first
  leave(account, gateway);

  const groupId = nextGroupId();
  // Do NOT pre-populate group_code on initial group creation. Free Fire client
  // displays "TEAM CODE?" button when group_code is empty. When the user taps
  // "TEAM CODE?", GetGroupCode is called to generate and sync the code.
  const group = {
    group_id: groupId,
    host_id: uid,
    group_mode: reqObj.group_mode != null ? Number(reqObj.group_mode) : 3, // Default Squad (3)
    game_mode: reqObj.game_mode != null ? Number(reqObj.game_mode) : 1,
    match_mode: reqObj.match_mode != null ? Number(reqObj.match_mode) : 2, // Default BR Ranked (2)
    map_ids: Array.isArray(reqObj.map_ids) && reqObj.map_ids.length ? reqObj.map_ids : [1],
    difficulty: reqObj.difficulty != null ? Number(reqObj.difficulty) : 0,
    is_public: true,
    // auto_group = the client's AUTO-FILL / auto-match flag, NOT a "show full
    // lobby" toggle. When true the client renders an auto-formed team: every
    // slot shows READY, there is no captain, the crown is hidden and mode-switch
    // (GameOpeningInfo) is locked. A manual captain-led team (the team-code flow
    // shown in the reference lobby with START + team code) MUST be false so the
    // creator is rendered as captain.
    auto_group: Boolean(reqObj.auto_group),
    group_code: '',
    secret_code: reqObj.secret_code || '',
    required_rank: reqObj.required_rank || 0,
    group_tag: reqObj.group_tag || '',
    workshop_code: reqObj.workshop_code || '',
    workshop_name: reqObj.workshop_name || '',
    region: account.region || 'DEFAULT',
    members: [
      { account, role: ROLE_CAPTAIN, ready: false }
    ]
  };

  groupsMap.set(groupId, group);
  playerGroupMap.set(uid, groupId);

  const info = toGroupInfo(group);
  logger.info(`[group] CREATE id=${groupId} uid=${uid} (Captain role=${ROLE_CAPTAIN}) mode=${group.group_mode} game_mode=${group.game_mode}`);
  return info;
}

function change(account, reqObj = {}, gateway) {
  const uid = Number(account.uid || account.account_id);
  let groupId = playerGroupMap.get(uid);
  let group = groupId ? groupsMap.get(groupId) : null;

  if (!group) {
    return create(account, reqObj, gateway);
  }

  // Only the captain can change group settings
  if (Number(group.host_id) !== uid) {
    logger.warn(`[group] CHANGE rejected: uid=${uid} is not captain of group=${group.group_id}`);
    return toGroupInfo(group);
  }

  if (reqObj.group_mode != null) group.group_mode = Number(reqObj.group_mode);
  if (reqObj.game_mode != null) group.game_mode = Number(reqObj.game_mode);
  if (Array.isArray(reqObj.map_ids) && reqObj.map_ids.length) group.map_ids = reqObj.map_ids;
  if (reqObj.match_mode != null) group.match_mode = Number(reqObj.match_mode);
  if (reqObj.difficulty != null) group.difficulty = Number(reqObj.difficulty);
  if (reqObj.auto_group != null) group.auto_group = reqObj.auto_group;

  const info = toGroupInfo(group);
  logger.info(`[group] CHANGE id=${group.group_id} uid=${uid} mode=${group.group_mode} game_mode=${group.game_mode}`);
  broadcastToGroup(group, gateway, EGroup.CHANGE_NTF, 'tcp.GroupInfo', info);
  broadcastGroupInfo(group, gateway);
  return info;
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

  const isCaptain = Number(group.host_id) === uid;

  if (isCaptain) {
    // READY belongs to members only.  Starting a team must go through
    // GROUP/START so the reply is GroupStartNtf (cmd 10), rather than a
    // GroupInfo accidentally encoded as a READY reply (cmd 15).  This keeps
    // the captain's button in the START state and avoids invisible queues.
    if (ready) logger.info(`[group] ignoring READY from captain uid=${uid}; waiting for GROUP/START`);
    return toGroupInfo(group);
  }

  // Non-captain member toggles ready state
  const member = group.members.find((m) => Number(m.account.uid || m.account.account_id) === uid);
  if (member) {
    member.ready = !!ready;
    logger.info(`[group] READY id=${group.group_id} uid=${uid} ready=${member.ready}`);
    broadcastToGroup(group, gateway, EGroup.READY_NTF, 'tcp.GroupInfo', toGroupInfo(group));
    broadcastGroupInfo(group, gateway);
  }
  return toGroupInfo(group);
}

function invite(account, inviteeId, gateway, reqObj = {}) {
  const uid = Number(account.uid || account.account_id);
  let group = getGroupForAccount(uid);
  let isNewGroup = false;

  if (!group) {
    // Player is currently SOLO -> create a Squad (mode 3) with inviter as Captain
    const preferredMode = reqObj.group_mode != null && Number(reqObj.group_mode) > 0
      ? Number(reqObj.group_mode)
      : 3; // Default Squad
    create(account, {
      group_mode: preferredMode,
      game_mode: reqObj.game_mode != null ? Number(reqObj.game_mode) : 1
    }, gateway);
    group = getGroupForAccount(uid);
    isNewGroup = true;
  }

  const groupInfo = toGroupInfo(group);

  // NOTE: If this is a new group, the GroupInvite.js handler replies with
  // resCmd=CREATE which will deliver the GroupInfo to the inviter's client
  // and switch them from Solo to Team lobby. We do NOT duplicate-notify here.

  const inviterInfo = buildGroupMemberInfo(account, ROLE_CAPTAIN, false);
  const inviteNtf = {
    group_id: Number(group.group_id),
    inviter_info: inviterInfo,
    map_ids: group.map_ids,
    game_mode: group.game_mode,
    group_mode: group.group_mode,
    match_mode: group.match_mode,
    secret_code: group.secret_code || ''
  };

  const targetUid = Number(inviteeId);
  const inviteChannelType = Number((reqObj && reqObj.channel_type) || 0);

  logger.info(`[group] INVITE group=${group.group_id} from captain=${uid} to uid=${targetUid} channel_type=${inviteChannelType}`);

  if (gateway) {
    if (targetUid > 0) {
      // Direct 1-on-1 player invitation
      gateway.notify(targetUid, EProtocol.GROUP, EGroup.INVITE_NTF, 'tcp.GroupInviteNtf', inviteNtf);
    } else if (inviteChannelType === 1 || inviteChannelType === 2 || targetUid === 0) {
      // World / Guild Recruitment Broadcast
      const sel = account.selected_items || {};
      const briefProfile = {
        nickname: String(account.nickname || 'Player'),
        head_pic: Number(sel.head_pic || account.head_pic || 902000074),
        banner_id: Number(sel.banner_id || account.banner_id || 901000029),
        rank: Number(account.rank || 1),
        pin_id: Number(sel.pin_id || account.pin_id || 0),
        role: 0
      };

      const recruitMsg = {
        sender_id: Number(uid),
        channel_id: 0,
        channel_type: inviteChannelType === 2 ? 1 : 5, // 5 = WORLD, 1 = CLAN
        content: `[Team ${group.group_id}] Join my team!`,
        send_at: Math.floor(Date.now() / 1000),
        group_id: Number(group.group_id),
        msg_type: 1, // FAST / RECRUITMENT card
        extra_info: JSON.stringify({
          group_id: Number(group.group_id),
          game_mode: Number(group.game_mode),
          group_mode: Number(group.group_mode),
          map_ids: group.map_ids || [1]
        }),
        profile: briefProfile,
        channel_lang: (reqObj && reqObj.language) || 'ar'
      };

      // Fan-out to all connected players
      if (gateway.sessions) {
        for (const sessionUid of gateway.sessions.keys()) {
          // Send GroupInviteNtf so Recruitment tab populates
          gateway.notify(sessionUid, EProtocol.GROUP, EGroup.INVITE_NTF, 'tcp.GroupInviteNtf', inviteNtf);
          // Send TextMsgReq on CHANNEL protocol (18) so World Chat renders the Recruitment invite card
          gateway.notify(sessionUid, 18, 2, 'tcp.TextMsgReq', recruitMsg, 0);
        }
      }
    }
  }
  return groupInfo;
}

function join(account, targetIdOrCode, gateway, groupCode = null) {
  const uid = Number(account.uid || account.account_id);
  let group = null;

  // 1. Try finding by group_id numeric
  const numericId = Number(targetIdOrCode);
  if (numericId > 0 && groupsMap.has(numericId)) {
    group = groupsMap.get(numericId);
  }

  // 2. Try finding by group_code if provided or if targetIdOrCode is a code
  if (!group && groupCode) {
    group = getGroupByCode(groupCode);
  }
  if (!group && typeof targetIdOrCode === 'string' && targetIdOrCode.length >= 4) {
    group = getGroupByCode(targetIdOrCode);
  }

  // 3. Try finding group by host/participant account ID
  if (!group && numericId > 0) {
    group = getGroupForAccount(numericId);
  }

  if (!group) {
    logger.warn(`[group] JOIN failed: group not found (target=${targetIdOrCode} code=${groupCode})`);
    return { error: EGroupErr.NOGROUP || 2 };
  }

  // Check member capacity
  const maxCap = maxMembersForMode(group.group_mode);
  const isAlreadyIn = group.members.some((m) => Number(m.account.uid || m.account.account_id) === uid);
  if (!isAlreadyIn && group.members.length >= maxCap) {
    logger.warn(`[group] JOIN failed: group ${group.group_id} full (${group.members.length}/${maxCap})`);
    return { error: EGroupErr.REACHMAXMEMBER || 8 };
  }

  leaveExistingGroup(uid, gateway);

  const existingIdx = group.members.findIndex((m) => Number(m.account.uid || m.account.account_id) === uid);
  const isCaptain = Number(group.host_id) === uid;
  const role = isCaptain ? ROLE_CAPTAIN : ROLE_MEMBER;
  const ready = false;

  if (existingIdx >= 0) {
    group.members[existingIdx] = { account, role, ready };
  } else {
    group.members.push({ account, role, ready });
  }
  playerGroupMap.set(uid, group.group_id);

  const info = toGroupInfo(group);
  logger.info(`[group] JOIN suss id=${group.group_id} uid=${uid} (members=${group.members.length}/${maxCap})`);

  // Broadcast JOIN_NTF and GROUPINFO to ALL members (including joiner)
  broadcastToGroup(group, gateway, EGroup.JOIN_NTF, 'tcp.GroupInfo', info);
  broadcastGroupInfo(group, gateway);

  return { info, group };
}

function getGroupCode(account, gateway) {
  const uid = Number(account.uid || account.account_id);
  let group = getGroupForAccount(uid);
  if (!group) {
    create(account, { group_mode: 3 }, gateway); // Default Squad when generating Team Code
    group = getGroupForAccount(uid);
  }

  const code = generateGroupCode(group);
  const info = toGroupInfo(group);

  // Broadcast updated GroupInfo with code so teammates see the code in lobby
  broadcastGroupInfo(group, gateway);

  return { group, code, info };
}

function showEmote(account, emoteId, randomIdList, gateway) {
  const uid = Number(account.uid || account.account_id);
  const group = getGroupForAccount(uid);
  const payload = {
    account_id: uid,
    emote_id: Number(emoteId || 0),
    random_id_list: Array.isArray(randomIdList) ? randomIdList : []
  };

  if (group) {
    logger.info(`[group] SHOW_EMOTE group=${group.group_id} uid=${uid} emote=${payload.emote_id}`);
    broadcastToGroup(group, gateway, EGroup.SHOWEMOTE_NTF, 'tcp.ShowEmoteNtf', payload);
  }
  return payload;
}

function showPetAction(account, actionId, gateway) {
  const uid = Number(account.uid || account.account_id);
  const group = getGroupForAccount(uid);
  const payload = {
    account_id: uid,
    action_id: Number(actionId || 0)
  };

  if (group) {
    logger.info(`[group] SHOW_PET_ACTION group=${group.group_id} uid=${uid} action=${payload.action_id}`);
    broadcastToGroup(group, gateway, EGroup.SHOWPETACTION_NTF, 'tcp.ShowPetActionNtf', payload);
  }
  return payload;
}

function changeAvailableMaps(account, availableMaps, gateway) {
  const uid = Number(account.uid || account.account_id);
  const group = getGroupForAccount(uid);
  const payload = {
    account_id: uid,
    available_maps: Array.isArray(availableMaps) ? availableMaps : []
  };

  if (group) {
    broadcastToGroup(group, gateway, EGroup.CHANGEAVAILABLEMAPS_NTF, 'tcp.GroupChangeAvailableMapsNtf', payload);
  }
  return payload;
}

function kick(account, kickoutId, gateway) {
  const uid = Number(account.uid || account.account_id);
  const group = getGroupForAccount(uid);
  if (!group) return { error: EGroupErr.NOTINGROUP || 7 };

  // Only captain can kick
  if (Number(group.host_id) !== uid) {
    logger.warn(`[group] KICK failed: uid=${uid} is not captain of group=${group.group_id}`);
    return { error: EGroupErr.NOTGROUPCAPTAIN || 37 };
  }

  const targetUid = Number(kickoutId);
  const targetIdx = group.members.findIndex((m) => Number(m.account.uid || m.account.account_id) === targetUid);
  if (targetIdx < 0) {
    return { error: EGroupErr.NOTINGROUP || 7 };
  }

  // Remove kicked member
  const [removed] = group.members.splice(targetIdx, 1);
  playerGroupMap.delete(targetUid);

  logger.info(`[group] KICK uid=${targetUid} from group=${group.group_id} by captain=${uid}`);

  // Notify kicked member
  if (gateway) {
    try {
      gateway.notify(targetUid, EProtocol.GROUP, EGroup.LEAVE_NTF, 'tcp.GroupLeaveNtf', {
        leaver_id: targetUid,
        reason: 5, // KICKOUT
        group_info: null
      });
      gateway.notify(targetUid, EProtocol.GROUP, EGroup.DISMISS_NTF, 'tcp.GroupDismissNtf', {
        leaver_id: targetUid,
        group_id: group.group_id,
        reason: 5 // KICKOUT
      });
    } catch (e) {
      logger.warn(`[group] KICK notify error to uid=${targetUid}: ${e.message}`);
    }
  }

  const info = toGroupInfo(group);
  broadcastToGroup(group, gateway, EGroup.LEAVE_NTF, 'tcp.GroupLeaveNtf', {
    leaver_id: targetUid,
    reason: 5, // KICKOUT
    group_info: info
  });
  broadcastGroupInfo(group, gateway);

  return { info, group };
}

function changePubPvt(account, isPublic, gateway) {
  const uid = Number(account.uid || account.account_id);
  const group = getGroupForAccount(uid);
  if (!group) return null;

  group.is_public = !!isPublic;
  const info = toGroupInfo(group);

  broadcastToGroup(group, gateway, EGroup.CHANGEPUBPVT_NTF, 'tcp.ChangePubPvtNtf', {
    is_public: group.is_public
  });
  broadcastGroupInfo(group, gateway);

  return info;
}

function broadcastToGroup(group, gateway, cmd, typeName, payload, ret = 0) {
  if (!group || !gateway || !Array.isArray(group.members)) return;
  for (const m of group.members) {
    const uid = Number(m.account.uid || m.account.account_id);
    if (uid > 0) {
      try {
        gateway.notify(uid, EProtocol.GROUP, cmd, typeName, payload, ret);
      } catch (e) {
        logger.warn(`[group] broadcastToGroup cmd=${cmd} to uid=${uid} failed: ${e.message}`);
      }
    }
  }
}

function broadcastGroupInfo(group, gateway) {
  if (!group || !gateway) return;
  const info = toGroupInfo(group);
  if (!info) return;
  // DIAGNOSTIC: confirm GROUPINFO(14) actually LEAVES the server. toGroupInfo()
  // above already logged the payload ([group][EMIT]); this line confirms the
  // PUSH fired and to how many recipients. On party create the delayed push must
  // reach the creator (recipients>=1). If this line never appears after a create,
  // or shows recipients=0, the notify never got to the creator's client — that is
  // the delivery defect (client renders member: READY, no crown, mode-select
  // locked), not the payload.
  const recipients = Array.isArray(group.members)
    ? group.members.filter((m) => Number(m.account.uid || m.account.account_id) > 0).length
    : 0;
  logger.info(
    `[group][PUSH] GROUPINFO(${EGroup.GROUPINFO}) gid=${Number(group.group_id)} ` +
    `host_id=${Number(group.host_id) || 0} recipients=${recipients}`
  );
  broadcastToGroup(group, gateway, EGroup.GROUPINFO, 'tcp.GroupInfo', info);
}

module.exports = {
  ROLE_MEMBER,
  ROLE_CAPTAIN,
  create,
  change,
  leave,
  setReady,
  invite,
  join,
  getGroupCode,
  showEmote,
  showPetAction,
  changeAvailableMaps,
  kick,
  changePubPvt,
  getGroupForAccount,
  getGroupByCode,
  toGroupInfo,
  buildGroupMemberInfo,
  broadcastGroupInfo,
  broadcastToGroup
};
