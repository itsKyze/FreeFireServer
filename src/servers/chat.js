'use strict';

/**
 * Free Fire 1.69.1 Chat Server
 *
 * TCP protocol 18 = CHANNEL:
 *   1 TEXT_MSG
 *   2 TEXT_MSG_NTF
 *   3 JOIN_CHANNEL
 *   4 LEAVE_CHANNEL
 *   5 JOIN_WORLD_CHAN_NTF
 *
 * This server intentionally uses the same server->client framing as src/tcp/gateway.js:
 * MessageNotify is PLAINTEXT on the server->client side. Client->server application
 * payloads are AES-decrypted.
 *
 * Channels are canonicalized:
 *   ${WORLD_CHANNEL_KEY}
 *   clan:<clan_id>
 *   room:<room_id>
 *   whisper:<low_uid>:<high_uid>
 *
 * Redis is used only for cross-instance fan-out. Local delivery happens FIRST, so a
 * Redis/PubSub problem cannot make the local sender see no message.
 */

require('dotenv').config();

const crypto = require('crypto');
const net = require('net');
const config = require('../../config/default');
const logger = require('../logger');
const { getRepo } = require('../db/repo');
const { getBus } = require('../bus/instance');
const { decode: decodeBus } = require('../bus/proto');
const { lookup } = require('../protocol/protos');
const {
  CMD,
  INIT_ACK,
  decrypt,
  parseClientFrames,
  encodeServerFrame,
} = require('../tcp/framing');

const PROTOCOL = Object.freeze({ CHANNEL: 18, CHAT: 30 });

const CHANNEL = Object.freeze({
  TEXT_MSG: 1,
  TEXT_MSG_NTF: 2,
  JOIN_CHANNEL: 3,
  LEAVE_CHANNEL: 4,
  JOIN_WORLD_CHAN_NTF: 5,
});

const CHANNEL_TYPE = Object.freeze({
  GROUP: 0,
  CLAN: 1,
  WHISPER: 2,
  ROOM: 3,
  CHAMPIONSHIP: 4,
  WORLD: 5,
  GROUP_FAST: 6,
  CUP: 7,
  SERIES_TEAM: 8,
});

const MAX_TEXT = 256;
const HISTORY_LIMIT = 50;
const LOCAL_PUBLISH_TTL_MS = 5000;

// World channel: 0 is the client's bootstrap/request value.
// The server assigns a stable non-zero global channel ID and returns it in
// JoinWorldChanNtf. The client then stores that value as WorldChannelID.
const WORLD_CHANNEL_ID = 1;
const WORLD_CHANNEL_KEY = `world:${WORLD_CHANNEL_ID}`;

// uid -> session
const sessions = new Map();

// canonical channel key -> Set<uid>
const channels = new Map();

// canonical channel key -> serialized TextMsgReq payloads
const history = new Map();

// Payload fingerprints generated locally. When Redis echoes our own PubSub event back
// to this process, the fingerprint is consumed and the event is not delivered twice.
const localPublished = new Map();

function asNumber(v, d = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

function uidOf(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function fingerprint(buf) {
  return crypto.createHash('sha1').update(Buffer.from(buf || [])).digest('hex');
}

function markLocalPublished(payload) {
  const fp = fingerprint(payload);
  localPublished.set(fp, Date.now() + LOCAL_PUBLISH_TTL_MS);
  return fp;
}

function consumeLocalPublished(payload) {
  const fp = fingerprint(payload);
  const expires = localPublished.get(fp);
  if (!expires) return false;
  localPublished.delete(fp);
  return expires >= Date.now();
}

function cleanupLocalPublished() {
  const now = Date.now();
  for (const [fp, expires] of localPublished) {
    if (expires < now) localPublished.delete(fp);
  }
}

setInterval(cleanupLocalPublished, LOCAL_PUBLISH_TTL_MS).unref?.();

function isWorldChannel(req) {
  const type = asNumber(req.channel_type);
  const id = asNumber(req.channel_id);

  // Normal world channel
  if (type === CHANNEL_TYPE.WORLD) return true;

  // Fast Team Recruitment (GROUP_FAST = 6) routes to World Chat
  if (type === CHANNEL_TYPE.GROUP_FAST) return true;

  // Some client builds serialize global/world tab as GROUP(0) with channel_id=0
  if (type === CHANNEL_TYPE.GROUP && id === 0) return true;

  // Match assigned world channel ID or bootstrap 0
  if ((id === WORLD_CHANNEL_ID || id === 0) && (type === CHANNEL_TYPE.WORLD || type === CHANNEL_TYPE.GROUP || type === CHANNEL_TYPE.GROUP_FAST)) {
    return true;
  }

  // Some client builds use ROOM type with a small world shard id.
  return type === CHANNEL_TYPE.ROOM && id >= 68 && id <= 70;
}

function canonicalChannel(req) {
  const type = asNumber(req.channel_type);
  const id = asNumber(req.channel_id);

  if (isWorldChannel(req)) return WORLD_CHANNEL_KEY;

  if (type === CHANNEL_TYPE.CLAN) {
    const clanId = id || asNumber(req.group_id);
    return clanId ? `clan:${clanId}` : '';
  }

  if (type === CHANNEL_TYPE.ROOM) {
    const roomId = id || asNumber(req.group_id);
    return roomId ? `room:${roomId}` : '';
  }

  if (type === CHANNEL_TYPE.WHISPER) {
    const a = uidOf(req.sender_id);
    const b = id || asNumber(req.group_id);
    if (!a || !b || a === b) return '';
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    return `whisper:${lo}:${hi}`;
  }

  // Other channel types are kept separate, but NEVER split by region/language.
  return `${type}:${id || 0}`;
}

function addToChannel(uid, key) {
  if (!uid || !key) return;
  let set = channels.get(key);
  if (!set) {
    set = new Set();
    channels.set(key, set);
  }
  set.add(uid);
  const s = sessions.get(uid);
  if (s) s.channels.add(key);
}

function removeFromChannel(uid, key) {
  const set = channels.get(key);
  if (set) {
    set.delete(uid);
    if (!set.size) channels.delete(key);
  }
  const s = sessions.get(uid);
  if (s) s.channels.delete(key);
}

function removeFromAll(uid) {
  const s = sessions.get(uid);
  if (!s) return;
  for (const key of [...s.channels]) removeFromChannel(uid, key);
}

function rememberMessage(key, payload) {
  if (!key || !payload?.length) return;
  let list = history.get(key);
  if (!list) {
    list = [];
    history.set(key, list);
  }
  list.push(Buffer.from(payload));
  if (list.length > HISTORY_LIMIT) list.splice(0, list.length - HISTORY_LIMIT);
}

function safeBus() {
  try {
    return getBus();
  } catch (e) {
    logger.warn(`[chat] bus unavailable: ${e.message}`);
    return null;
  }
}

function encode(typeName, obj) {
  const T = lookup(typeName);
  if (!T) throw new Error(`${typeName} protobuf type unavailable`);
  return Buffer.from(T.encode(T.fromObject(obj || {})).finish());
}

function decode(typeName, data) {
  const T = lookup(typeName);
  if (!T) throw new Error(`${typeName} protobuf type unavailable`);
  return T.toObject(T.decode(data || Buffer.alloc(0)), {
    longs: Number,
    enums: Number,
    bytes: Buffer,
    defaults: true,
  });
}

/**
 * Exact same server->client MessageNotify construction as src/tcp/gateway.js.
 * Do NOT AES-encrypt this payload: the client receive path expects plaintext.
 */
function sendNotify(socket, accountId, protocol, ret, cmd, content) {
  const MessageNotify = lookup('MessageNotify');
  if (!MessageNotify) throw new Error('MessageNotify protobuf type unavailable');

  const bytes = MessageNotify.encode(MessageNotify.fromObject({
    account_id: uidOf(accountId),
    protocol: asNumber(protocol),
    ret: asNumber(ret),
    cmd: asNumber(cmd),
    content: Buffer.from(content || []),
  })).finish();

  socket.write(encodeServerFrame(asNumber(protocol), Buffer.from(bytes)));
}

function profileFor(account) {
  return {
    nickname: account.nickname || 'Player',
    head_pic: asNumber(account.avatar_id || account.head_pic),
    banner_id: asNumber(account.banner_id),
    rank: asNumber(account.rank, 1),
    pin_id: asNumber(account.pin_id),
    role: asNumber(account.role),
  };
}

function buildTextPayload(sender, req, channelIdOverride) {
  const world = isWorldChannel(req);
  const rawType = asNumber(req.channel_type);
  const type = world ? (rawType === CHANNEL_TYPE.GROUP_FAST ? CHANNEL_TYPE.GROUP_FAST : CHANNEL_TYPE.WORLD) : rawType;
  const channelId = world
    ? WORLD_CHANNEL_ID
    : (channelIdOverride != null ? asNumber(channelIdOverride) : asNumber(req.channel_id));

  return encode('tcp.TextMsgReq', {
    sender_id: uidOf(sender.account.uid),
    channel_id: channelId,
    channel_type: type,
    content: String(req.content || '').slice(0, MAX_TEXT),
    send_at: asNumber(req.send_at, Math.floor(Date.now() / 1000)),
    group_id: asNumber(req.group_id),
    msg_type: asNumber(req.msg_type),
    extra_info: String(req.extra_info || '').slice(0, 1024),
    profile: profileFor(sender.account),
    channel_lang: String(req.channel_lang || 'ar'),
  });
}

function deliverPayloadToUid(uid, payload) {
  const target = sessions.get(uid);
  if (!target) return false;

  try {
    sendNotify(
      target.socket,
      uid,
      PROTOCOL.CHANNEL,
      0,
      CHANNEL.TEXT_MSG_NTF,
      payload
    );
    return true;
  } catch (e) {
    logger.warn(`[chat] delivery failed uid=${uid}: ${e.message}`);
    return false;
  }
}

function localBroadcast(key, payload, excludeUid = 0) {
  const members = channels.get(key) || new Set();
  let count = 0;

  for (const uid of members) {
    if (uid === excludeUid) continue;
    if (deliverPayloadToUid(uid, payload)) count++;
  }

  return count;
}

function localWorldBroadcast(payload) {
  let count = 0;
  for (const [uid] of sessions) {
    if (deliverPayloadToUid(uid, payload)) count++;
  }
  return count;
}

function publishPush(targetAccountId, payload) {
  const bus = safeBus();
  if (!bus) return false;

  try {
    bus.publishPS('chat.push', 'GatewayPush', {
      target_account_id: uidOf(targetAccountId),
      protocol: PROTOCOL.CHANNEL,
      cmd: CHANNEL.TEXT_MSG_NTF,
      content: Buffer.from(payload),
    });
    return true;
  } catch (e) {
    logger.warn(`[chat] bus publish failed: ${e.message}`);
    return false;
  }
}

function deliverBusBroadcast(payload) {
  let req;
  try {
    req = decode('tcp.TextMsgReq', payload);
  } catch (e) {
    logger.warn(`[chat] bus TextMsgReq decode failed: ${e.message}`);
    return 0;
  }

  const key = canonicalChannel(req);
  if (isWorldChannel(req)) {
    const n = localWorldBroadcast(payload);
    rememberMessage(WORLD_CHANNEL_KEY, payload);
    return n;
  }

  if (!key) return 0;

  let recipients = 0;
  const members = channels.get(key) || new Set();

  for (const uid of members) {
    // For whisper, the canonical payload must use the recipient as channel_id
    // from that recipient's perspective.
    let out = payload;
    if (asNumber(req.channel_type) === CHANNEL_TYPE.WHISPER) {
      out = encode('tcp.TextMsgReq', {
        ...req,
        channel_id: uidOf(req.sender_id),
      });
    }
    if (deliverPayloadToUid(uid, out)) recipients++;
  }

  rememberMessage(key, payload);
  return recipients;
}

function sendJoinAck(sender) {
  sendNotify(
    sender.socket,
    sender.account.uid,
    PROTOCOL.CHANNEL,
    0,
    CHANNEL.JOIN_CHANNEL,
    Buffer.alloc(0)
  );
}

function sendLeaveAck(sender) {
  sendNotify(
    sender.socket,
    sender.account.uid,
    PROTOCOL.CHANNEL,
    0,
    CHANNEL.LEAVE_CHANNEL,
    Buffer.alloc(0)
  );
}

function sendWorldInfo(sender, clientChannelId) {
  const assignedChannelId = WORLD_CHANNEL_ID;
  const payload = encode('tcp.JoinWorldChanNtf', {
    channel_id: assignedChannelId,
    left_talk_times_default: 100,
    left_talk_times_fast: 20,
    daily_msg_limit_default: 100,
    daily_msg_limit_fast: 20,
    enable_custom_msg: true,
  });

  sendNotify(
    sender.socket,
    sender.account.uid,
    PROTOCOL.CHANNEL,
    0,
    CHANNEL.JOIN_WORLD_CHAN_NTF,
    payload
  );

  logger.info(
    `[chat] WORLD_INFO_SENT uid=${uidOf(sender.account.uid)} ` +
    `client_requested_channel_id=${asNumber(clientChannelId)} ` +
    `assigned_channel_id=${assignedChannelId} ` +
    `talk_default=100 talk_fast=20 custom=true`
  );
}

function replayHistory(sender, key) {
  const list = history.get(key);
  if (!list?.length) return;

  for (const payload of list) {
    deliverPayloadToUid(sender.account.uid, payload);
  }
}

async function joinChannel(sender, req) {
  const uid = uidOf(sender.account.uid);

  if (isWorldChannel(req)) {
    addToChannel(uid, WORLD_CHANNEL_KEY);

    // ACK first. The 1.69.1 UI can keep the send control disabled until JOIN is acked.
    sendJoinAck(sender);
    sendWorldInfo(sender, asNumber(req.channel_id));

    const replayed = !sender.worldHistoryReplayed;
    if (replayed) {
      replayHistory(sender, WORLD_CHANNEL_KEY);
      sender.worldHistoryReplayed = true;
    } else {
      logger.info(`[chat] uid=${uid} WORLD rejoin: history replay skipped`);
    }

    logger.info(
      `[chat] uid=${uid} joined WORLD key=${WORLD_CHANNEL_KEY} ` +
      `client_channel_type=${asNumber(req.channel_type)} ` +
      `client_channel_id=${asNumber(req.channel_id)} ` +
      `assigned_channel_id=${WORLD_CHANNEL_ID}`
    );
    return;
  }

  const key = canonicalChannel(req);
  if (!key) {
    logger.warn(`[chat] uid=${uid} rejected JOIN type=${asNumber(req.channel_type)} id=${asNumber(req.channel_id)}`);
    sendJoinAck(sender);
    return;
  }

  addToChannel(uid, key);
  sendJoinAck(sender);
  replayHistory(sender, key);

  logger.info(
    `[chat] uid=${uid} joined channel type=${asNumber(req.channel_type)} ` +
    `id=${asNumber(req.channel_id)} key=${key}`
  );
}

function leaveChannel(sender, req) {
  const uid = uidOf(sender.account.uid);
  const key = isWorldChannel(req) ? WORLD_CHANNEL_KEY : canonicalChannel(req);

  if (key) removeFromChannel(uid, key);
  sendLeaveAck(sender);

  logger.info(`[chat] uid=${uid} left key=${key || 'unknown'}`);
}

async function areFriends(a, b) {
  if (!a || !b || a === b) return false;
  try {
    const ids = await getRepo().getFriendIds(a);
    return Array.isArray(ids) && ids.some((x) => uidOf(x) === b);
  } catch (e) {
    logger.warn(`[chat] friend lookup ${a}<->${b} failed: ${e.message}`);
    return false;
  }
}

async function sendText(sender, req) {
  const uid = uidOf(sender.account.uid);
  const text = String(req.content || '').trim();

  if (!text) {
    logger.info(`[chat] TEXT ignored empty uid=${uid}`);
    return;
  }

  req.sender_id = uid;
  req.content = text.slice(0, MAX_TEXT);

  const type = asNumber(req.channel_type);

  // WORLD ---------------------------------------------------------------
  if (isWorldChannel(req)) {
    const payload = buildTextPayload(sender, req);

    // Local delivery FIRST. This makes the sender see their own message immediately.
    const localCount = localWorldBroadcast(payload);
    rememberMessage(WORLD_CHANNEL_KEY, payload);

    // Publish for other chat-server instances. We mark the payload so this same
    // process ignores Redis's own echo and does not double-deliver.
    const bus = safeBus();
    if (bus) {
      markLocalPublished(payload);
      publishPush(0, payload);
    }

    logger.info(
      `[chat] WORLD uid=${uid} channel_id=${WORLD_CHANNEL_ID} ` +
      `local_recipients=${localCount} text=${JSON.stringify(text)}`
    );
    return;
  }

  // FRIEND / WHISPER ----------------------------------------------------
  if (type === CHANNEL_TYPE.WHISPER) {
    const peerUid = asNumber(req.channel_id || req.group_id);

    if (!peerUid || peerUid === uid) {
      logger.warn(`[chat] WHISPER rejected uid=${uid} peer=${peerUid}`);
      return;
    }

    if (!(await areFriends(uid, peerUid))) {
      logger.warn(`[chat] WHISPER rejected not-friends uid=${uid} peer=${peerUid}`);
      return;
    }

    // Sender sees channel_id=peer, receiver sees channel_id=sender.
    const senderPayload = buildTextPayload(sender, req, peerUid);
    const receiverPayload = buildTextPayload(sender, req, uid);

    deliverPayloadToUid(uid, senderPayload);

    const peerLocal = deliverPayloadToUid(peerUid, receiverPayload);

    // Save under the canonical two-user key.
    const key = canonicalChannel({
      ...req,
      sender_id: uid,
      channel_id: peerUid,
      channel_type: CHANNEL_TYPE.WHISPER,
    });
    rememberMessage(key, senderPayload);

    const bus = safeBus();
    if (bus) {
      // Send only to the peer through PubSub. If peer is local, mark the receiver
      // payload so our own subscriber will ignore the echo.
      if (peerLocal) markLocalPublished(receiverPayload);
      publishPush(peerUid, receiverPayload);
    }

    logger.info(
      `[chat] WHISPER uid=${uid} peer=${peerUid} local_peer=${peerLocal} ` +
      `text=${JSON.stringify(text)}`
    );
    return;
  }

  // CLAN / ROOM / OTHER -----------------------------------------------
  const key = canonicalChannel(req);

  if (!key) {
    logger.warn(
      `[chat] TEXT rejected: no canonical channel uid=${uid} ` +
      `type=${type} id=${asNumber(req.channel_id)} group=${asNumber(req.group_id)}`
    );
    return;
  }

  const payload = buildTextPayload(sender, req);

  // Guarantee sender membership even if the client didn't resend JOIN after
  // reconnecting. This was a major source of "recipients=0" in the old version.
  addToChannel(uid, key);

  const localCount = localBroadcast(key, payload);
  rememberMessage(key, payload);

  const bus = safeBus();
  if (bus) {
    markLocalPublished(payload);
    publishPush(0, payload);
  }

  logger.info(
    `[chat] TEXT uid=${uid} type=${type} channel=${asNumber(req.channel_id)} ` +
    `key=${key} local_recipients=${localCount} text=${JSON.stringify(text)}`
  );
}

async function handleApp(socket, state, frameCmd, encryptedPayload) {
  let plain;

  try {
    plain = decrypt(encryptedPayload || Buffer.alloc(0));
  } catch (e) {
    logger.warn(`[chat] uid=${state.account.uid}: payload decrypt failed: ${e.message}`);
    return;
  }

  let preq;
  try {
    preq = decode('ProtoReq', plain);
  } catch (e) {
    logger.warn(`[chat] uid=${state.account.uid}: ProtoReq decode failed: ${e.message}`);
    return;
  }

  // frameCmd = BASE protocol (18 CHANNEL / 30 CHAT).
  // preq.cmd = sub-command (1 TEXT / 3 JOIN / 4 LEAVE).
  const protocol = asNumber(frameCmd);
  const subcmd = asNumber(preq.cmd);
  const data = Buffer.isBuffer(preq.data) ? preq.data : Buffer.alloc(0);

  if (protocol === PROTOCOL.CHANNEL) {
    try {
      switch (subcmd) {
        case CHANNEL.JOIN_CHANNEL:
          await joinChannel(state, decode('tcp.ChannelIDReq', data));
          return;

        case CHANNEL.LEAVE_CHANNEL:
          leaveChannel(state, decode('tcp.ChannelIDReq', data));
          return;

        case CHANNEL.TEXT_MSG:
          await sendText(state, decode('tcp.TextMsgReq', data));
          return;

        default:
          // A few 1.69.1 clients wrap the world TEXT_MSG in the channel protocol
          // but leave the ProtoReq subcmd at a stale/default value. If the payload
          // is a valid TextMsgReq, process it instead of silently dropping it.
          try {
            const maybeText = decode('tcp.TextMsgReq', data);
            if (String(maybeText.content || '').trim()) {
              await sendText(state, maybeText);
              return;
            }
          } catch (_) {}
          logger.warn(`[chat] uid=${state.account.uid}: unknown CHANNEL subcmd=${subcmd}`);
          return;
      }
    } catch (e) {
      logger.warn(
        `[chat] uid=${state.account.uid}: CHANNEL cmd=${subcmd} failed: ${e.stack || e}`
      );
      return;
    }
  }

  // Protocol 30 is used by ReportChat / LikeMsg in the supplied 1.69.1 proto.
  // A few private client builds have been observed putting TextMsgReq behind 30,
  // so accept a valid TextMsgReq without interfering with report/like traffic.
  if (protocol === PROTOCOL.CHAT) {
    try {
      const maybeText = decode('tcp.TextMsgReq', data);
      if (
        String(maybeText.content || '').trim() &&
        asNumber(maybeText.channel_type) >= 0 &&
        asNumber(maybeText.channel_type) <= 8
      ) {
        await sendText(state, maybeText);
        return;
      }
    } catch (_) {
      // Fall through to an empty acknowledgement.
    }

    sendNotify(
      socket,
      state.account.uid,
      PROTOCOL.CHAT,
      0,
      subcmd,
      Buffer.alloc(0)
    );
    return;
  }

  logger.info(
    `[chat] uid=${state.account.uid}: unsupported protocol=${protocol} subcmd=${subcmd}`
  );
}

function startBusSubscription() {
  const bus = safeBus();
  if (!bus) {
    logger.info('[chat] redis bus disabled; local delivery mode');
    return;
  }

  bus.subscribePS('chat.push', (env) => {
    try {
      const msg = decodeBus('GatewayPush', env.payload);
      const payload = Buffer.from(msg.content || []);

      // This is the PubSub echo of a message already delivered locally.
      if (consumeLocalPublished(payload)) {
        return;
      }

      const target = uidOf(msg.target_account_id);

      if (target) {
        const targetSession = sessions.get(target);
        if (!targetSession) return;

        let out = payload;
        try {
          const req = decode('tcp.TextMsgReq', payload);
          if (asNumber(req.channel_type) === CHANNEL_TYPE.WHISPER) {
            out = encode('tcp.TextMsgReq', {
              ...req,
              channel_id: uidOf(req.sender_id),
            });
          }
        } catch (_) {}

        if (deliverPayloadToUid(target, out)) {
          try {
            const req = decode('tcp.TextMsgReq', out);
            rememberMessage(canonicalChannel(req), out);
          } catch (_) {}
        }

        logger.info(`[chat] BUS_TARGET uid=${target}`);
        return;
      }

      const n = deliverBusBroadcast(payload);
      logger.info(`[chat] BUS_BROADCAST recipients=${n}`);
    } catch (e) {
      logger.warn(`[chat] bus push failed: ${e.stack || e}`);
    }
  });

  logger.info('[chat] chat.push subscription ready');
}

function createChatServer() {
  return net.createServer((socket) => {
    const peer = `${socket.remoteAddress}:${socket.remotePort}`;
    socket.setNoDelay(true);
    logger.info(`[chat] connection from ${peer}`);

    let buf = Buffer.alloc(0);
    let state = null;
    let queue = Promise.resolve();

    socket.on('data', (chunk) => {
      queue = queue.then(async () => {
        buf = Buffer.concat([buf, chunk]);

        let parsed;
        try {
          parsed = parseClientFrames(buf);
        } catch (e) {
          logger.warn(`[chat] frame parse error ${peer}: ${e.message}`);
          socket.destroy();
          return;
        }

        buf = parsed.rest;

        for (const frame of parsed.frames) {
          if (frame.cmd === CMD.HEARTBEAT) {
            socket.write(INIT_ACK);
            continue;
          }

          if (frame.cmd === CMD.AUTH) {
            let token;

            try {
              token = decrypt(frame.payload).toString('utf8');
            } catch (e) {
              logger.warn(`[chat] ${peer}: auth decrypt failed`);
              socket.destroy();
              return;
            }

            const account = token ? await getRepo().getByToken(token) : null;
            if (!account) {
              logger.warn(`[chat] ${peer}: invalid/expired token`);
              socket.destroy();
              return;
            }

            // A UID must own only one active chat socket.
            const previous = sessions.get(uidOf(account.uid));
            if (previous && previous.socket !== socket) {
              try {
                previous.socket.destroy();
              } catch (_) {}
            }

            if (state) removeFromAll(uidOf(state.account.uid));

            state = {
              socket,
              account,
              region: frame.region,
              channels: new Set(),
              worldHistoryReplayed: false,
            };

            sessions.set(uidOf(account.uid), state);
            socket.write(INIT_ACK);

            // 1.69.1 can occasionally omit the explicit JOIN_CHANNEL after reconnect.
            // Auto-join the world channel so the chat input is enabled immediately; a
            // later client JOIN is idempotent. This also guarantees JoinWorldChanNtf is
            // delivered before the first TEXT_MSG.
            try {
              await joinChannel(state, {
                channel_type: CHANNEL_TYPE.WORLD,
                channel_id: 0,
                channel_lang: 'ar',
              });
            } catch (e) {
              logger.warn(`[chat] uid=${account.uid}: automatic WORLD join failed: ${e.message}`);
            }

            logger.info(
              `[chat] authenticated uid=${account.uid} ` +
              `nickname="${account.nickname || ''}" region=${frame.region}`
            );
            continue;
          }

          if (!state) {
            logger.warn(`[chat] ${peer}: app packet before auth cmd=${frame.cmd}`);
            continue;
          }

          await handleApp(socket, state, frame.cmd, frame.payload);
        }
      }).catch((e) => {
        logger.warn(`[chat] data error ${peer}: ${e.stack || e}`);
      });
    });

    socket.on('close', () => {
      if (state) {
        const uid = uidOf(state.account.uid);
        removeFromAll(uid);

        if (sessions.get(uid)?.socket === socket) {
          sessions.delete(uid);
        }
      }

      logger.info(`[chat] disconnected ${peer}`);
    });

    socket.on('error', (e) => {
      logger.warn(`[chat] socket error ${peer}: ${e.code || e.message}`);
    });
  });
}

startBusSubscription();

const server = createChatServer();
const port = Number(process.env.CHAT_PORT || config.protocol.chatPort || 10200);

server.listen(port, '0.0.0.0', () => {
  logger.info(`[chat] text-chat listening on ${port} world_channel_id=${WORLD_CHANNEL_ID}`);
});

function shutdown(signal) {
  logger.info(`[chat] received ${signal}. Shutting down.`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
