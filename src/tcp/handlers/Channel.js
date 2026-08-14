'use strict';

/**
 * CHANNEL handlers (EProtocol.CHANNEL = 18).
 *
 * The client uses channels for ALL in-game text chat:
 *   - Group chat  (ChannelType = GROUP = 0)
 *   - Room chat   (ChannelType = ROOM  = 3)
 *   - World chat  (ChannelType = WORLD = 5)
 *
 * Flow:
 *   1. Client sends JOIN_CHANNEL (subcmd=3) with channel_id / channel_type.
 *      Server replies with JOIN_CHANNEL (same subcmd, ret=0) → client unlocks the send button.
 *   2. Client sends TEXT_MSG (subcmd=1) with the message.
 *      Server ACKs to the sender (ret=0) AND broadcasts TEXT_MSG_NTF (subcmd=2) to
 *      every OTHER member of the same channel so they see the message in real time.
 *   3. Client sends LEAVE_CHANNEL (subcmd=4) on exit → server ACKs.
 *
 * Channel membership is tracked in-memory per gateway node.
 * For a small private server this is sufficient; no Redis fan-out needed.
 */

const { EProtocol, EChannel } = require('../protocol');
const { getRepo } = require('../../db/repo');

// channelKey -> Set<uid>
const channelMembers = new Map();

function channelKey(channelId, channelType) {
  return `${channelType}:${channelId}`;
}

function joinChannel(key, uid) {
  if (!channelMembers.has(key)) channelMembers.set(key, new Set());
  channelMembers.get(key).add(uid);
}

function leaveChannel(key, uid) {
  const s = channelMembers.get(key);
  if (s) { s.delete(uid); if (s.size === 0) channelMembers.delete(key); }
}

function getMembers(key) {
  return channelMembers.get(key) || new Set();
}

// ── JOIN_CHANNEL (subcmd = 3) ─────────────────────────────────────────────────
async function handleJoin(reqObj, ctx) {
  const { channel_id, channel_type } = reqObj;
  const key = channelKey(channel_id, channel_type);
  joinChannel(key, ctx.account.uid);
  ctx.logger.info(`[channel] uid=${ctx.account.uid} joined channel key=${key}`);
  // Reply with empty success → client sees channel as active
  return {};
}

// ── TEXT_MSG (subcmd = 1) ─────────────────────────────────────────────────────
async function handleTextMsg(reqObj, ctx) {
  const { channel_id, channel_type, content } = reqObj;
  const key = channelKey(channel_id, channel_type);

  // Make sure sender is in the channel
  joinChannel(key, ctx.account.uid);

  const sendAt = reqObj.send_at || Math.floor(Date.now() / 1000);

  // Build sender BriefProfile for the NTF
  let profile = reqObj.profile || null;
  if (!profile) {
    try {
      const acc = await getRepo().getById(ctx.account.uid);
      if (acc) {
        profile = {
          account_id: acc.uid,
          nickname: acc.nickname || '',
          head_pic: acc.head_pic || 0,
          avatar_id: acc.avatar_id || 0,
          rank: acc.rank || 0
        };
      }
    } catch (e) { /* best effort */ }
  }

  const ntfObj = {
    sender_id: ctx.account.uid,
    channel_id,
    channel_type,
    content,
    send_at: sendAt,
    group_id: reqObj.group_id || 0,
    msg_type: reqObj.msg_type || 0,
    extra_info: reqObj.extra_info || '',
    profile,
    channel_lang: reqObj.channel_lang || ''
  };

  // Broadcast TEXT_MSG_NTF (subcmd = 2) to all OTHER members in the channel
  const members = getMembers(key);
  let delivered = 0;
  for (const uid of members) {
    if (uid === ctx.account.uid) continue; // skip sender
    const sent = ctx.gateway.notify(
      uid,
      EProtocol.CHANNEL,        // 18
      EChannel.TEXT_MSG_NTF,    // 2
      'tcp.TextMsgReq',
      ntfObj,
      0
    );
    if (sent) delivered++;
  }

  ctx.logger.info(
    `[channel] uid=${ctx.account.uid} -> channel key=${key} msg="${content}" delivered=${delivered}/${members.size - 1}`
  );

  // ACK to sender (subcmd = 1, ret = 0)
  return {};
}

// ── LEAVE_CHANNEL (subcmd = 4) ────────────────────────────────────────────────
async function handleLeave(reqObj, ctx) {
  const { channel_id, channel_type } = reqObj;
  const key = channelKey(channel_id, channel_type);
  leaveChannel(key, ctx.account.uid);
  ctx.logger.info(`[channel] uid=${ctx.account.uid} left channel key=${key}`);
  return {};
}

// ── REPORT_CHAT (EChat.REPORT_CHAT = 1, but on EProtocol.CHAT = 30) ──────────
// No-op — just ACK so the client doesn't hang.
async function handleReportChat(reqObj, ctx) {
  ctx.logger.info(`[channel] REPORT_CHAT uid=${ctx.account.uid} (ignored)`);
  return {};
}

// ── LIKE_MSG (EChat.LIKE_MSG = 2, on EProtocol.CHAT = 30) ────────────────────
async function handleLikeMsg(reqObj, ctx) {
  ctx.logger.info(`[channel] LIKE_MSG uid=${ctx.account.uid} (ignored)`);
  return {};
}

module.exports = [
  // ── EProtocol.CHANNEL = 18 ──────────────────────────────────────────────
  {
    protocol: EProtocol.CHANNEL,   // 18
    subcmd:   EChannel.TEXT_MSG,   // 1
    reqType:  'tcp.TextMsgReq',
    resType:  null,                // ACK has no body
    resCmd:   EChannel.TEXT_MSG,   // 1
    handler:  handleTextMsg
  },
  {
    protocol: EProtocol.CHANNEL,
    subcmd:   EChannel.TEXT_MSG_NTF,   // 2 — client may send; just ACK
    reqType:  'tcp.TextMsgReq',
    resType:  null,
    resCmd:   EChannel.TEXT_MSG_NTF,
    handler:  async (req, ctx) => ({})
  },
  {
    protocol: EProtocol.CHANNEL,
    subcmd:   EChannel.JOIN_CHANNEL,   // 3
    reqType:  'tcp.ChannelIDReq',
    resType:  null,
    resCmd:   EChannel.JOIN_CHANNEL,
    handler:  handleJoin
  },
  {
    protocol: EProtocol.CHANNEL,
    subcmd:   EChannel.LEAVE_CHANNEL,  // 4
    reqType:  'tcp.ChannelIDReq',
    resType:  null,
    resCmd:   EChannel.LEAVE_CHANNEL,
    handler:  handleLeave
  },
  {
    protocol: EProtocol.CHANNEL,
    subcmd:   EChannel.JOIN_WORLD_CHAN_NTF,  // 5
    reqType:  'tcp.ChannelIDReq',
    resType:  null,
    resCmd:   EChannel.JOIN_WORLD_CHAN_NTF,
    handler:  async (req, ctx) => ({})
  },
  // ── EProtocol.CHAT = 30 (like/report reactions) ─────────────────────────
  {
    protocol: EProtocol.CHAT,     // 30
    subcmd:   1,                  // EChat.REPORT_CHAT
    reqType:  'tcp.ReportChatReq',
    resType:  null,
    resCmd:   1,
    handler:  handleReportChat
  },
  {
    protocol: EProtocol.CHAT,     // 30
    subcmd:   2,                  // EChat.LIKE_MSG
    reqType:  'tcp.LikeMsgReq',
    resType:  null,
    resCmd:   2,
    handler:  handleLikeMsg
  }
];
