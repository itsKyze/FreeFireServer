'use strict';

/**
 * CHANNEL handlers (EProtocol.CHANNEL = 18).
 *
 * The client uses channels for ALL in-game text chat:
 *   - Group / Team chat  (ChannelType = GROUP = 0)
 *   - Clan chat          (ChannelType = CLAN  = 1)
 *   - Room chat          (ChannelType = ROOM  = 3)
 *   - World chat         (ChannelType = WORLD = 5)
 *
 * Flow:
 *   1. Client sends JOIN_CHANNEL (subcmd=3) with channel_id / channel_type.
 *      Server replies with ChannelIDReq (ret=0) → client unlocks the send button.
 *   2. Client sends TEXT_MSG (subcmd=1) with the message.
 *      Server ACKs to the sender (subcmd=1, ret=0) AND broadcasts TEXT_MSG_NTF (subcmd=2) to
 *      ALL channel members (including sender) so the UI renders the chat bubble in real time.
 *   3. Client sends LEAVE_CHANNEL (subcmd=4) on exit → server ACKs.
 *   4. Client sends JOIN_WORLD_CHAN_NTF (subcmd=5) when it opens the World Chat tab →
 *      server registers the player into the world channel (key=5:0).
 */

const crypto = require('crypto');
const { lookup } = require('../../protocol/protos');
const { EProtocol, EChannel } = require('../protocol');

// channelKey -> Set<uid>
const channelMembers = new Map();

// Reverse lookup: uid -> Set<channelKey> so leaveAll() on disconnect is O(channels), not O(all)
const memberChannels = new Map();

// channelKey -> uid -> channel_secret. The client keeps the send button LOCKED until
// JOIN_CHANNEL returns a non-empty channel_secret it can echo back on every TEXT_MSG.
// channelKey -> uid -> channel_secret
const channelSecrets = new Map();
// uid -> permanent secret
const playerSecrets = new Map();

function getSecret(key, uid) {
  const composite = (channelSecrets.get(key) || new Map()).get(uid);
  if (composite) return composite;
  return playerSecrets.get(uid) || '';
}

function setSecret(key, uid, secret) {
  if (!channelSecrets.has(key)) channelSecrets.set(key, new Map());
  channelSecrets.get(key).set(uid, secret);
  if (secret) playerSecrets.set(uid, secret);
}

function newSecret(uid) {
  // Always generate a fresh 32-char hex secret (128-bit random).
  // Do NOT reuse the clan_channel_secret sent by the client (it's only 16 chars)
  // because the client's send button stays locked when secret length < 32.
  const existing = uid ? playerSecrets.get(uid) : null;
  if (existing && existing.length >= 32) return existing;
  const sec = crypto.randomBytes(16).toString('hex'); // 32 hex chars
  if (uid) playerSecrets.set(uid, sec);
  return sec;
}

// WORLD channel key — always channel_id=0, channel_type=5
const WORLD_CHANNEL_KEY = '5:0';

function channelKey(channelId, channelType) {
  return `${channelType}:${channelId}`;
}

// Some 1.70 clients omit channel_type for messages typed in the World tab.
// Protobuf decodes that omission as 0 (GROUP), which used to put the message
// into a private "0:0" channel: it appeared locally as a dim/yellow pending
// line but was never delivered globally.  Channel id 0 has no valid group,
// so treat that wire-default combination as the World channel.
function normalizeChannel(channelId, channelType) {
  const id = Number(channelId || 0);
  const type = Number(channelType != null ? channelType : 5);
  if (id === 0 && (type === 0 || type === 5 || type === 6)) {
    return { channel_id: 0, channel_type: type === 6 ? 6 : 5 };
  }
  return {
    channel_id: id,
    channel_type: type
  };
}

function joinChannel(key, uid) {
  if (!channelMembers.has(key)) channelMembers.set(key, new Set());
  channelMembers.get(key).add(uid);
  // Reverse map
  if (!memberChannels.has(uid)) memberChannels.set(uid, new Set());
  memberChannels.get(uid).add(key);
}

function leaveChannel(key, uid) {
  const s = channelMembers.get(key);
  if (s) {
    s.delete(uid);
    if (s.size === 0) channelMembers.delete(key);
  }
  const r = memberChannels.get(uid);
  if (r) {
    r.delete(key);
    if (r.size === 0) memberChannels.delete(uid);
  }
}

/** Remove a player from active channel rosters on disconnect, but KEEP secrets persistent */
function leaveAll(uid) {
  const keys = memberChannels.get(uid);
  if (!keys) return;
  for (const key of keys) {
    const s = channelMembers.get(key);
    if (s) { s.delete(uid); if (s.size === 0) channelMembers.delete(key); }
  }
  memberChannels.delete(uid);
}

function getMembers(key) {
  return channelMembers.get(key) || new Set();
}

// ── JOIN_CHANNEL (subcmd = 3) ─────────────────────────────────────────────────
async function handleJoin(reqObj, ctx) {
  const { channel_lang, channel_secret } = reqObj;
  const { channel_id, channel_type } = normalizeChannel(reqObj.channel_id, reqObj.channel_type);
  const key = channelKey(channel_id, channel_type);
  const uid = ctx.account.uid || ctx.account.account_id;
  joinChannel(key, uid);

  // Issue a fresh 32-char secret if the client didn't bring a valid one
  const secret = (channel_secret && channel_secret.length >= 32)
    ? channel_secret
    : (getSecret(key, uid) || newSecret(uid));
  setSecret(key, uid, secret);

  // Auto-join the World channel too so WORLD senders reach this player immediately
  joinChannel(WORLD_CHANNEL_KEY, uid);
  if (!getSecret(WORLD_CHANNEL_KEY, uid)) {
    setSecret(WORLD_CHANNEL_KEY, uid, secret);
  }

  // Push JOIN_WORLD_CHAN_NTF (cmd=5) with JoinWorldChanNtf on every join so the
  // world-chat text composer and fast team recruitment checkbox are ALWAYS active
  if (ctx.gateway && ctx.gateway.notifyRaw) {
    const T = lookup('tcp.JoinWorldChanNtf');
    if (T) {
      const worldNtf = {
        channel_id: 0, // World channel ID is ALWAYS 0
        left_talk_times_default: 9999,
        left_talk_times_fast: 9999,
        daily_msg_limit_default: 9999,
        daily_msg_limit_fast: 9999,
        enable_custom_msg: true
      };
      const content = Buffer.from(T.encode(T.fromObject(worldNtf)).finish());
      ctx.gateway.notifyRaw(uid, EProtocol.CHANNEL, EChannel.JOIN_WORLD_CHAN_NTF, content, 0);
      ctx.logger.info(`[channel] uid=${uid} pushed JOIN_WORLD_CHAN_NTF (enable_custom_msg=true, left_fast=999)`);
    }
  }

  ctx.logger.info(`[channel] uid=${uid} joined channel key=${key} secret=${secret.length}B`);
  return {
    channel_id: (channel_id != null) ? channel_id : 0,
    channel_type: (channel_type != null) ? channel_type : 0,
    channel_lang: channel_lang || '',
    channel_secret: secret
  };
}

// ── JOIN_WORLD_CHAN_NTF (subcmd = 5) — client opened the World Chat tab ───────
async function handleJoinWorld(reqObj, ctx) {
  const uid = ctx.account.uid || ctx.account.account_id;
  joinChannel(WORLD_CHANNEL_KEY, uid);
  const secret = (reqObj && reqObj.channel_secret && reqObj.channel_secret.length >= 8)
    ? reqObj.channel_secret
    : (getSecret(WORLD_CHANNEL_KEY, uid) || newSecret());
  setSecret(WORLD_CHANNEL_KEY, uid, secret);
  ctx.logger.info(`[channel] uid=${uid} joined WORLD channel (subcmd=5)`);
  // Reply with the world channel info unlocking custom text messaging
  return {
    channel_id: 0,
    left_talk_times_default: 9999,
    left_talk_times_fast: 9999,
    daily_msg_limit_default: 9999,
    daily_msg_limit_fast: 9999,
    enable_custom_msg: true
  };
}

// ── TEXT_MSG (subcmd = 1) ─────────────────────────────────────────────────────
async function handleTextMsg(reqObj, ctx) {
  const normalized = normalizeChannel(
    reqObj && reqObj.channel_id,
    reqObj && reqObj.channel_type,
  );
  const channel_id = normalized.channel_id;
  const channel_type = normalized.channel_type;
  const content = (reqObj && reqObj.content) || '';
  const key = channelKey(channel_id, channel_type);
  const uid = Number(ctx.account.uid || ctx.account.account_id);

  // Ensure sender is registered in this channel (and holds a secret)
  joinChannel(key, uid);
  if (!channelSecrets.has(key) || !channelSecrets.get(key).has(uid)) {
    setSecret(key, uid, newSecret());
  }
  const secret = getSecret(key, uid);

  const sendAt = (reqObj && reqObj.send_at != null && Number(reqObj.send_at) > 0)
    ? Number(reqObj.send_at)
    : Math.floor(Date.now() / 1000);

  // Build sender BriefProfile matching tcp.proto BriefProfile exactly
  const sel = ctx.account.selected_items || {};
  const p = (reqObj && reqObj.profile) || {};
  const profile = {
    nickname: String(p.nickname || ctx.account.nickname || 'Player'),
    head_pic: Number(p.head_pic || sel.head_pic || ctx.account.head_pic || 902000074),
    banner_id: Number(p.banner_id || sel.banner_id || ctx.account.banner_id || 901000029),
    rank: Number(p.rank || ctx.account.rank || 1),
    pin_id: Number(p.pin_id || sel.pin_id || ctx.account.pin_id || 0),
    role: Number(p.role || 0)
  };

  const ntfObj = {
    sender_id: Number(reqObj && reqObj.sender_id ? reqObj.sender_id : uid),
    channel_id: Number(channel_id),
    channel_type: Number(channel_type),
    content: String(content),
    send_at: Number(sendAt),
    group_id: Number(reqObj.group_id || 0),
    msg_type: Number(reqObj.msg_type || 0),
    extra_info: String(reqObj.extra_info || ''),
    profile,
    channel_lang: String(reqObj.channel_lang || 'ar')
  };

  // Collect delivery targets
  const targets = new Set(getMembers(key));
  targets.add(uid); // always include sender

  // For World Chat (type=5), Fast Team Recruitment (type=6) and Clan Chat (type=1): fan out to ALL online gateway sessions
  if (channel_type === 5 || channel_type === 6 || channel_type === 1 || key === WORLD_CHANNEL_KEY) {
    if (ctx.gateway && ctx.gateway.sessions && ctx.gateway.sessions.size > 0) {
      for (const memberUid of ctx.gateway.sessions.keys()) {
        const nUid = Number(memberUid);
        if (nUid > 0) {
          targets.add(nUid);
          // Register them so future world messages reach them
          if (channel_type === 5 || channel_type === 6 || key === WORLD_CHANNEL_KEY) {
            joinChannel(WORLD_CHANNEL_KEY, nUid);
            if (!channelSecrets.has(WORLD_CHANNEL_KEY) || !channelSecrets.get(WORLD_CHANNEL_KEY).has(nUid)) {
              setSecret(WORLD_CHANNEL_KEY, nUid, newSecret());
            }
          }
        }
      }
    }
  }

  let delivered = 0;
  for (const memberUid of targets) {
    if (!memberUid || Number(memberUid) <= 0) continue;  // Skip invalid UIDs
    try {
      const sent = ctx.gateway.notify(
        memberUid,
        EProtocol.CHANNEL,        // 18
        EChannel.TEXT_MSG_NTF,    // 2
        'tcp.TextMsgReq',
        ntfObj,
        0
      );
      if (sent) delivered++;
    } catch (e) {
      ctx.logger.warn(`[channel] delivery to uid=${memberUid} failed: ${e.message}`);
    }
  }

  // Cross-service bridge: publish to Redis bus (chat.push) so chat-server clients receive it
  try {
    const { getBus } = require('../../bus/instance');
    const bus = getBus();
    if (bus) {
      const T = lookup('tcp.TextMsgReq');
      if (T) {
        const payload = Buffer.from(T.encode(T.fromObject(ntfObj)).finish());
        bus.publishPS('chat.push', 'GatewayPush', {
          target_account_id: (channel_type === 5 || channel_type === 6 || key === WORLD_CHANNEL_KEY) ? 0 : uid,
          protocol: EProtocol.CHANNEL,
          cmd: EChannel.TEXT_MSG_NTF,
          payload
        }).catch(() => {});
      }
    }
  } catch (_) {}

  ctx.logger.info(
    `[channel] uid=${uid} -> channel key=${key} msg="${content}" delivered=${delivered}/${targets.size}`
  );

  // Return the TextMsgReq so the client gets a complete ACK response on subcmd=1
  return ntfObj;
}

// ── LEAVE_CHANNEL (subcmd = 4) ────────────────────────────────────────────────
async function handleLeave(reqObj, ctx) {
  const { channel_id, channel_type } = normalizeChannel(reqObj.channel_id, reqObj.channel_type);
  const key = channelKey(channel_id, channel_type);
  const uid = ctx.account.uid || ctx.account.account_id;
  leaveChannel(key, uid);
  ctx.logger.info(`[channel] uid=${uid} left channel key=${key}`);
  return {
    channel_id: channel_id || 0,
    channel_type: channel_type || 0
  };
}

// ── REPORT_CHAT / LIKE_MSG ───────────────────────────────────────────────────
async function handleReportChat(reqObj, ctx) {
  ctx.logger.info(`[channel] REPORT_CHAT uid=${ctx.account.uid}`);
  return {};
}

async function handleLikeMsg(reqObj, ctx) {
  ctx.logger.info(`[channel] LIKE_MSG uid=${ctx.account.uid}`);
  return {};
}

module.exports = [
  // ── EProtocol.CHANNEL = 18 ──────────────────────────────────────────────
  {
    protocol: EProtocol.CHANNEL,   // 18
    subcmd:   EChannel.TEXT_MSG,   // 1
    reqType:  'tcp.TextMsgReq',
    resType:  'tcp.TextMsgReq',
    resCmd:   EChannel.TEXT_MSG,   // 1
    handler:  handleTextMsg
  },
  {
    protocol: EProtocol.CHANNEL,
    subcmd:   EChannel.TEXT_MSG_NTF,   // 2
    reqType:  'tcp.TextMsgReq',
    resType:  'tcp.TextMsgReq',
    resCmd:   EChannel.TEXT_MSG_NTF,
    handler:  async (req) => req
  },
  {
    protocol: EProtocol.CHANNEL,
    subcmd:   EChannel.JOIN_CHANNEL,   // 3
    reqType:  'tcp.ChannelIDReq',
    resType:  'tcp.ChannelIDReq',
    resCmd:   EChannel.JOIN_CHANNEL,
    handler:  handleJoin
  },
  {
    protocol: EProtocol.CHANNEL,
    subcmd:   EChannel.LEAVE_CHANNEL,  // 4
    reqType:  'tcp.ChannelIDReq',
    resType:  'tcp.ChannelIDReq',
    resCmd:   EChannel.LEAVE_CHANNEL,
    handler:  handleLeave
  },
  {
    protocol: EProtocol.CHANNEL,
    subcmd:   EChannel.JOIN_WORLD_CHAN_NTF,  // 5
    reqType:  'tcp.ChannelIDReq',
    resType:  'tcp.JoinWorldChanNtf',
    resCmd:   EChannel.JOIN_WORLD_CHAN_NTF,
    handler:  handleJoinWorld
  },
  // ── EProtocol.CHAT = 30 ─────────────────────────────────────────────────
  {
    protocol: EProtocol.CHAT,     // 30
    subcmd:   1,
    reqType:  'tcp.ReportChatReq',
    resType:  null,
    resCmd:   1,
    handler:  handleReportChat
  },
  {
    protocol: EProtocol.CHAT,     // 30
    subcmd:   2,
    reqType:  'tcp.LikeMsgReq',
    resType:  null,
    resCmd:   2,
    handler:  handleLikeMsg
  }
];

module.exports.leaveAll = leaveAll;
module.exports.newSecret = newSecret;
module.exports.setSecret = setSecret;
module.exports.joinChannel = joinChannel;
