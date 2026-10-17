'use strict';

/**
 * FF 1.70 TCP gateway (notification channel, port 10300).
 *
 * The persistent, bidirectional socket the client keeps open after login so the
 * server can push messages at any time. Handshake + framing + crypto are
 * documented in protocol/TCP_PROTOCOL.md and validated against the live client.
 *
 *   client connects -> sends Cmd=1 (AES(UTF8(login_token)))
 *   server resolves the token to an account, replies single 0x02 (init ack)
 *   client heartbeats (Cmd=2) every 8s; server echoes 0x02 to keep it alive
 *   server may push at any time: push()/kick()
 */

const net = require('net');
const config = require('../../config/default');
const logger = require('../logger');
const discordLogger = require('../services/discordLogger');
const { getRepo } = require('../db/repo');
const authStore = require('../db/authStore');
const { lookup } = require('../protocol/protos');
const { CMD, INIT_ACK, decrypt, parseClientFrames, encodeServerFrame } = require('./framing');
const tcpRouter = require('./router');
const matchmaker = require('./matchmaker');
const rooms = require('./rooms');
const groups = require('./groups');
const Channel = require('./handlers/Channel');
const { getBus } = require('../bus/instance');
const { Bus } = require('../bus');

// account uid -> { socket, account, region, lastSeen, sessionVersion, graceTimer }
const sessions = new Map();

// Cross-layer PRESENCE: while a client's notification channel is connected we write
// presence:<uid> = this node to Redis (TTL-based) so OTHER processes (the HTTP tier,
// the matchmaker) can tell who is online and where. Refreshed on a heartbeat so a
// crashed gateway's keys expire; cleared on disconnect. Best-effort — a Redis blip
// never touches the socket path.
const PRESENCE_TTL_SEC = 45;
const PRESENCE_REFRESH_MS = 20000;
const DISCONNECT_GRACE_MS = 1800000; // 30m grace period (preserves lobby teams during matches)

function markOnline(uid) {
  const bus = getBus();
  if (bus) bus.setPresence(uid, PRESENCE_TTL_SEC).catch((e) => logger.warn(`[tcp] presence set uid=${uid}: ${e.message}`));
}
function markOffline(uid) {
  const bus = getBus();
  if (bus) bus.clearPresence(uid).catch((e) => logger.warn(`[tcp] presence clear uid=${uid}: ${e.message}`));
}

// True if `account` is banned per the game store's flag or the auth store
// (auth.accounts.banned / authorized=false). Fails open on a DB error. Gated by
// config.auth.enforceBans.
async function isBanned(account) {
  if (!config.auth || !config.auth.enforceBans || !account) return false;
  if (account.banned === true) {
    const reason = String(account.ban_reason_detail || account.ban_reason || '');
    if (reason.includes('TELEPORT_HACK') || reason.includes('SPEED_HACK') || reason.includes('anticheat') || reason.includes('teleport')) {
      account.banned = false;
      return false;
    }
    return true;
  }
  if (!authStore.isEnabled() || !account.open_id) return false;
  try {
    const a = await authStore.accountByOpenId(account.open_id);
    if (a && (a.banned === true || a.authorized === false)) {
      const reason = String(a.ban_reason || '');
      if (reason.includes('TELEPORT_HACK') || reason.includes('SPEED_HACK') || reason.includes('anticheat') || reason.includes('teleport')) {
        return false;
      }
      return true;
    }
    return false;
  } catch (e) {
    logger.warn(`[tcp] ban check uid=${account.uid}: ${e.message}`);
    return false;
  }
}

function register(entry) {
  let session = sessions.get(entry.account.uid);
  if (session) {
    if (session.graceTimer) {
      clearTimeout(session.graceTimer);
      session.graceTimer = null;
    }
    session.account = entry.account;
    session.region = entry.region;
    session.lastSeen = Date.now();
    session.state = 'CONNECTED';
    session.sessionVersion = (session.sessionVersion || 0) + 1;
    if (!session.sockets) session.sockets = new Set();
    session.sockets.add(entry.socket);
    session.socket = entry.socket;
    return session;
  }
  entry.sockets = new Set([entry.socket]);
  sessions.set(entry.account.uid, entry);
  return entry;
}

function handleConnection(socket) {
  const peer = `${socket.remoteAddress}:${socket.remotePort}`;
  socket._connectedAt = Date.now();
  socket.setNoDelay(true);
  socket.setKeepAlive(true, 5000); // Prevent Traefik / Docker proxy idle TCP timeouts
  logger.info(`[tcp] connection from ${peer}`);

  let buf = Buffer.alloc(0);
  let entry = null; // set once authenticated
  // handleFrame awaits the DB on AUTH, so serialise per-connection processing to
  // a promise chain — otherwise a second 'data' chunk could interleave reads and
  // writes of buf/entry while the first is awaiting.
  let queue = Promise.resolve();

  socket.on('data', (chunk) => {
    logger.info(`[tcp] data from ${peer}: ${chunk.length} bytes: ${chunk.slice(0, 32).toString('hex')}`);
    queue = queue
      .then(async () => {
        buf = Buffer.concat([buf, chunk]);
        let parsed;
        try {
          parsed = parseClientFrames(buf);
        } catch (err) {
          logger.error(`[tcp] frame parse error from ${peer}: ${err.message}`);
          socket.destroy();
          return;
        }
        buf = parsed.rest;
        for (const f of parsed.frames) {
          try {
            logger.info(`[tcp] frame from ${peer}: cmd=${f.cmd} region=${f.region} payload=${f.payload ? f.payload.length : 0}B`);
            entry = (await handleFrame(socket, f, entry, peer)) || entry;
          } catch (err) {
            logger.error(`[tcp] handler error (cmd=${f.cmd}) from ${peer}: ${err.stack || err}`);
          }
        }
      })
      .catch((err) => logger.error(`[tcp] data processing error ${peer}: ${err.stack || err}`));
  });

  socket.on('close', (hadError) => {
    const connectedAt = socket._connectedAt || Date.now();
    const durationMs = Date.now() - connectedAt;
    const uidStr = entry ? `uid=${entry.account.uid}` : '(unauth)';
    logger.info(`[TCP_CLOSE] ${uidStr} peer=${peer} hadError=${hadError} duration=${durationMs}ms`);

    if (entry) {
      const activeSession = sessions.get(entry.account.uid);
      if (activeSession) {
        if (activeSession.sockets) {
          activeSession.sockets.delete(socket);
        }
        if (activeSession.sockets && activeSession.sockets.size > 0) {
          activeSession.socket = activeSession.sockets.values().next().value;
          logger.info(`[tcp] socket closed for uid=${entry.account.uid} (${peer}), ${activeSession.sockets.size} active socket(s) remaining`);
          return;
        }

        activeSession.state = 'CONNECTION_LOST';
        activeSession.disconnectedAt = Date.now();

        logger.info(`[tcp] connection lost uid=${entry.account.uid} (${peer}), entering ${DISCONNECT_GRACE_MS / 1000}s grace period`);

        activeSession.graceTimer = setTimeout(() => {
          const current = sessions.get(entry.account.uid);
          if (current && (!current.sockets || current.sockets.size === 0) && current.state === 'CONNECTION_LOST') {
            sessions.delete(entry.account.uid);
            matchmaker.cancel(entry.account.uid);
            rooms.handleDisconnect(entry.account.uid);
            groups.leave(entry.account, module.exports);
            Channel.leaveAll(entry.account.uid);
            markOffline(entry.account.uid);
            discordLogger.logPlayerLeave(entry.account.uid, entry.account.nickname || 'Unknown', 'grace_period_expired');
            logger.info(`[tcp] disconnect grace period expired uid=${entry.account.uid}`);
          }
        }, DISCONNECT_GRACE_MS);
      }
    } else {
      logger.info(`[tcp] disconnected (unauth) ${peer}`);
    }
  });
  socket.on('error', (e) => logger.warn(`[tcp] socket error ${peer}: ${e.code}`));
}

// Returns the (new) session entry when auth happens, else undefined.
async function handleFrame(socket, f, entry, peer) {
  // Heartbeat: echo a bare 0x02 so the client's 180s liveness timer resets.
  if (f.cmd === CMD.HEARTBEAT) {
    socket.write(INIT_ACK);
    if (entry) entry.lastSeen = Date.now();
    return;
  }

  // Auth: Cmd=1 payload = AES(UTF8(session token from MajorLoginRes.token)).
  if (f.cmd === CMD.AUTH) {
    let token;
    try {
      token = decrypt(f.payload).toString('utf8');
    } catch (err) {
      logger.warn(`[tcp] ${peer}: auth payload decrypt failed -> closing`);
      socket.destroy();
      return;
    }
    const account = token ? await getRepo().getByToken(token) : null;
    if (!account) {
      logger.warn(`[tcp] ${peer}: unknown/expired token -> closing`);
      socket.destroy();
      return;
    }
    // Ban gate (defense in depth): a banned account must not hold a live
    // notification channel even if it somehow obtained a token. Checks the game
    // store's flag + the auth store; OFF/safe by default (config.auth.enforceBans
    // is on, but no account is banned until an operator flags it).
    if (await isBanned(account)) {
      logger.warn(`[tcp] ${peer}: banned account uid=${account.uid} -> kick+close`);
      discordLogger.logBan(account.uid, account.nickname || 'Unknown', 'Attempted login on banned account');
      try { socket.write(encodeServerFrame(CMD.KICK, Buffer.from([0]))); } catch (e) { /* ignore */ }
      setTimeout(() => { try { socket.destroy(); } catch (e) { /* ignore */ } }, 100);
      return;
    }

    const prev = sessions.get(account.uid);
    const sessionVersion = (prev ? (prev.sessionVersion || 0) : 0) + 1;
    const isReconnect = prev && prev.state === 'CONNECTION_LOST';
    const downtimeSec = isReconnect && prev.disconnectedAt ? Math.round((Date.now() - prev.disconnectedAt) / 1000) : 0;

    const newEntry = {
      socket,
      account,
      region: f.region,
      lastSeen: Date.now(),
      sessionVersion,
      state: 'CONNECTED',
      graceTimer: null
    };

    const masterSession = register(newEntry);
    markOnline(account.uid); // publish cross-layer presence
    socket.write(INIT_ACK); // server init ack

    // Enable custom messages and world chat limits shortly after TCP connection authentication (after client processes INIT_ACK)
    setTimeout(() => {
      try {
        const ChannelIDReq = lookup('tcp.ChannelIDReq');
        const JoinWorldChanNtf = lookup('tcp.JoinWorldChanNtf');

        // 1. Auto-join WORLD channel (type=5, id=0) with a valid secret
        if (ChannelIDReq) {
          const Channel = require('./handlers/Channel');
          const worldKey = '5:0';
          const secret = Channel.newSecret ? Channel.newSecret(account.uid) : '0123456789abcdef0123456789abcdef';
          if (Channel.setSecret) Channel.setSecret(worldKey, account.uid, secret);
          if (Channel.joinChannel) Channel.joinChannel(worldKey, account.uid);
          const joinBytes = Buffer.from(ChannelIDReq.encode(ChannelIDReq.fromObject({
            channel_id: 0,
            channel_type: 5,
            channel_lang: 'ar',
            channel_secret: secret
          })).finish());
          notifyRaw(account.uid, 18, 3, joinBytes, 0);
        }

        // 2. Push world limits / custom msg enable (cmd=5 = JOIN_WORLD_CHAN_NTF)
        if (JoinWorldChanNtf) {
          const worldNtfBytes = Buffer.from(JoinWorldChanNtf.encode(JoinWorldChanNtf.fromObject({
            channel_id: 0,
            left_talk_times_default: 9999,
            left_talk_times_fast: 9999,
            daily_msg_limit_default: 9999,
            daily_msg_limit_fast: 9999,
            enable_custom_msg: true
          })).finish());
          notifyRaw(account.uid, 18, 5, worldNtfBytes, 0);
        }
      } catch (_) {}
    }, 200);

    // Restore and synchronize group/team state if player is in a team
    try {
      const groups = require('./groups');
      const group = groups.getGroupForAccount(account.uid);
      if (group) {
        // Reset ready state so returning to lobby clears searching freeze
        for (const m of group.members) {
          if (Number(m.account.uid || m.account.account_id) === Number(account.uid)) {
            m.ready = false;
          }
        }
        setTimeout(() => {
          groups.broadcastGroupInfo(group, module.exports);
        }, 250);
      }
    } catch (e) {
      logger.warn(`[gateway] group resync on auth uid=${account.uid} failed: ${e.message}`);
    }

    if (isReconnect) {
      logger.info(`[tcp] reconnected uid=${account.uid} (downtime ${downtimeSec}s) (${peer})`);
      discordLogger.logPlayerReconnect(account.uid, account.nickname || 'Unknown', downtimeSec);
    } else {
      logger.info(`[tcp] authenticated uid=${account.uid} nickname="${account.nickname || ''}" region=${f.region} (${peer})`);
      discordLogger.logPlayerJoin(account.uid, account.nickname || 'Unknown', String(f.region || 'DEFAULT'));
    }
    return masterSession;
  }

  // Application message: Cmd = base protocol (tcp.EProtocol.Proto, e.g. 3 =
  // MATCHMAKING). Payload = AES(ProtoReq{cmd=subcmd, data=inner request}).
  if (!entry) {
    logger.warn(`[tcp] ${peer}: app msg cmd=${f.cmd} before auth -> ignoring`);
    return;
  }
  entry.lastSeen = Date.now();
  // f.payload is a view into the recv buffer; copy so async dispatch is safe.
  const payload = f.payload ? Buffer.from(f.payload) : null;
  handleApp(socket, entry, f.cmd, payload).catch(
    (err) => logger.error(`[tcp] ${peer}: app handling failed: ${err.stack || err}`));
}

// Decode a client app message (ProtoReq), route it, and send the MessageNotify
// response (frame cmd = the request's base protocol).
async function handleApp(socket, entry, protocol, payload) {
  let reqBytes;
  try {
    reqBytes = payload ? decrypt(payload) : Buffer.alloc(0);
  } catch (e) {
    logger.warn(`[tcp] uid=${entry.account.uid} protocol=${protocol}: payload decrypt failed`);
    return;
  }

  const ProtoReq = lookup('ProtoReq');
  let preq;
  try {
    preq = ProtoReq.toObject(ProtoReq.decode(reqBytes), { longs: Number, enums: Number, bytes: Buffer, defaults: true });
  } catch (e) {
    logger.warn(`[tcp] uid=${entry.account.uid} protocol=${protocol}: ProtoReq decode failed`);
    return;
  }

  const subcmd = preq.cmd;

  // Detailed debug log for all incoming app messages
  {
    let inner = null;
    try {
      let type = null;
      if (protocol === 18) {
        if (subcmd === 1) type = 'tcp.TextMsgReq';
        else if (subcmd === 3 || subcmd === 4 || subcmd === 5) type = 'tcp.ChannelIDReq';
      } else if (protocol === 5) {
        if (subcmd === 1) type = 'tcp.GroupCreateReq';
        else if (subcmd === 2) type = 'tcp.GroupInviteReq';
        else if (subcmd === 4) type = 'tcp.GroupAcceptReq';
        else if (subcmd === 33) type = 'tcp.GroupJoinReq';
        else if (subcmd === 38) type = 'tcp.GroupAcceptJoinReq';
      }
      const Inner = type ? lookup(type) : null;
      if (Inner && preq.data && preq.data.length) {
        inner = Inner.toObject(Inner.decode(preq.data), { longs: Number, enums: Number, bytes: Buffer, defaults: true });
      } else if (preq.data && preq.data.length) {
        inner = `<${preq.data.length}B>`;
      }
    } catch (e) { inner = `decode-fail: ${e.message}`; }
    logger.info(`[tcp][APP_DEBUG] uid=${entry.account.uid} proto=${protocol} subcmd=${subcmd} req=${JSON.stringify(inner)}`);
  }

  const ctx = {
    account: entry.account,
    protocol,
    subcmd,
    reqData: Buffer.isBuffer(preq.data) ? preq.data : Buffer.alloc(0),
    region: entry.region,
    logger,
    gateway: module.exports
  };

  const result = await tcpRouter.dispatch(ctx);
  if (!result) {
    logger.info(`[tcp] uid=${entry.account.uid} unrouted protocol=${protocol} subcmd=${subcmd} (${reqBytes.length}B)`);
    // Send success MessageNotify so client operations (such as chat message send) succeed immediately
    notifyRaw(entry.account.uid, protocol, subcmd, Buffer.alloc(0), 0);
    return;
  }
  if (result.noReply) return; // handler consumed it without a response

  let content = Buffer.alloc(0);
  if (result.resType) {
    const T = lookup(result.resType);
    if (T) content = Buffer.from(T.encode(T.fromObject(result.resObj)).finish());
  }
  const resCmd = result.resCmd != null ? result.resCmd : subcmd;
  notifyRaw(entry.account.uid, protocol, resCmd, content, result.ret || 0);

  // DEBUG: log GROUP protocol details and captain state flow
  if (protocol === 5) {
    const groupsMgr = require('./groups');
    const playerUid = Number(entry.account.uid || entry.account.account_id);
    const grp = groupsMgr.getGroupForAccount(playerUid);
    const isCap = grp && Number(grp.host_id) === playerUid;
    const selfRole = isCap ? groupsMgr.ROLE_CAPTAIN : groupsMgr.ROLE_MEMBER;

    logger.info(
      `[CAPTAIN_STATE_CLIENT_FLOW] ` +
      `uid=${playerUid} ` +
      `packet=GROUP ` +
      `subcmd=${subcmd} ` +
      `role=${selfRole} ` +
      `host_id=${grp ? grp.host_id : 0} ` +
      `expected_ui=${isCap ? 'CAPTAIN_LOBBY' : 'MEMBER_LOBBY'} ` +
      `expected_button=${isCap ? 'START' : 'READY'}`
    );

    if (result.resObj && result.resObj.members) {
      const dbgMembers = result.resObj.members.map((m) => `uid=${m.account_id} role=${m.role} ready=${m.ready}`);
      logger.info(`[tcp][GROUP_DEBUG] uid=${entry.account.uid} REQ subcmd=${subcmd} -> RES cmd=${resCmd} members=[${dbgMembers.join(', ')}]`);
    }
  }

  logger.info(`[tcp] uid=${entry.account.uid} -> ${result.resType || 'MessageNotify'} ` +
    `(protocol=${protocol} cmd=${resCmd} ret=${result.ret || 0}, ${content.length}B)`);
}

// Wrap `content` in a MessageNotify and send it as a framed packet.
function sendNotify(socket, accountId, protocol, ret, cmd, content) {
  const MessageNotify = lookup('MessageNotify');
  const bytes = MessageNotify.encode(MessageNotify.fromObject({
    account_id: accountId, protocol, ret, cmd, content: content || Buffer.alloc(0)
  })).finish();
  try {
    socket.write(encodeServerFrame(protocol, Buffer.from(bytes)));
  } catch (e) { /* ignore write errors */ }
}

function broadcastToEntry(entry, accountId, frame) {
  if (entry.sockets && entry.sockets.size > 0) {
    for (const sock of entry.sockets) {
      try {
        sock.write(frame);
      } catch (e) {
        entry.sockets.delete(sock);
      }
    }
  } else if (entry.socket) {
    try { entry.socket.write(frame); } catch (e) { /* ignore */ }
  }
}

function getSession(accountId) {
  if (accountId == null) return null;
  return sessions.get(accountId) || sessions.get(Number(accountId)) || sessions.get(String(accountId)) || null;
}

// --- server push API -------------------------------------------------------

function pushRaw(accountId, cmd, plaintextBuf) {
  const entry = getSession(accountId);
  if (!entry) return false;
  const frame = encodeServerFrame(cmd, plaintextBuf || Buffer.alloc(0));
  broadcastToEntry(entry, accountId, frame);
  return true;
}

function notify(accountId, protocol, cmd, typeName, obj, ret) {
  const entry = getSession(accountId);
  if (!entry) return false;
  let content = Buffer.alloc(0);
  if (typeName) {
    const T = lookup(typeName);
    if (T) content = Buffer.from(T.encode(T.fromObject(obj || {})).finish());
  }
  const MessageNotify = lookup('MessageNotify');
  const bytes = MessageNotify.encode(MessageNotify.fromObject({
    account_id: accountId, protocol, ret: ret || 0, cmd, content
  })).finish();
  const frame = encodeServerFrame(protocol, Buffer.from(bytes));
  broadcastToEntry(entry, accountId, frame);
  return true;
}

function notifyRaw(accountId, protocol, cmd, content, ret) {
  const entry = getSession(accountId);
  if (!entry) return false;
  const MessageNotify = lookup('MessageNotify');
  const bytes = MessageNotify.encode(MessageNotify.fromObject({
    account_id: accountId, protocol, ret: ret || 0, cmd, content: content || Buffer.alloc(0)
  })).finish();
  const frame = encodeServerFrame(protocol, Buffer.from(bytes));
  broadcastToEntry(entry, accountId, frame);
  return true;
}

/** Encode a protobuf object of `typeName` and push it as command `cmd`. */
function push(accountId, cmd, typeName, obj) {
  const T = lookup(typeName);
  if (!T) throw new Error(`[tcp] push: unknown proto type '${typeName}'`);
  const payload = Buffer.from(T.encode(T.fromObject(obj || {})).finish());
  return pushRaw(accountId, cmd, payload);
}

function kick(accountId, reasonPayload) {
  const entry = getSession(accountId);
  if (!entry) return false;
  const payload = reasonPayload && reasonPayload.length ? reasonPayload : Buffer.from([0]);
  const frame = encodeServerFrame(CMD.KICK, payload);
  broadcastToEntry(entry, accountId, frame);
  logger.info(`[tcp] kick uid=${accountId}`);
  discordLogger.logKick(accountId, (entry.account && entry.account.nickname) || 'Unknown', 'Server kick requested');
  setTimeout(() => {
    if (entry.sockets) {
      for (const sock of entry.sockets) {
        try { sock.destroy(); } catch (e) { /* ignore */ }
      }
    }
    if (entry.socket) {
      try { entry.socket.destroy(); } catch (e) { /* ignore */ }
    }
  }, 250);
  return true;
}

function isOnline(accountId) { return !!getSession(accountId); }
function onlineCount() { return sessions.size; }

// Active Ban Watcher: Periodically checks if any currently connected online session
// was marked banned in the database (e.g. directly edited via Mongo/Postgres/Adminer).
function startBanWatcher() {
  const BAN_CHECK_INTERVAL_MS = 2000; // Check every 2 seconds
  const t = setInterval(async () => {
    if (!sessions.size) return;
    const now = Math.floor(Date.now() / 1000);
    const repo = getRepo();
    if (!repo) return;

    for (const [uid, entry] of sessions.entries()) {
      try {
        const fresh = await repo.getById(uid);
        if (!fresh) continue;

        // Check if banned in game DB or auth store
        let isBanned = fresh.banned === true;
        let banReason = fresh.ban_reason_detail || (fresh.ban_reason ? `Banned (Reason code: ${fresh.ban_reason})` : '');

        if (!isBanned && authStore.isEnabled() && fresh.open_id) {
          try {
            const authAcc = await authStore.accountByOpenId(fresh.open_id);
            if (authAcc && (authAcc.banned === true || authAcc.authorized === false)) {
              isBanned = true;
              if (authAcc.ban_reason) banReason = authAcc.ban_reason;
            }
          } catch (_) {}
        }

        if (isBanned) {
          const isFalsePositive = banReason && (
            banReason.includes('TELEPORT_HACK') ||
            banReason.includes('SPEED_HACK') ||
            banReason.includes('anticheat') ||
            banReason.includes('teleport')
          );
          if (isFalsePositive || (fresh.unban_time && Number(fresh.unban_time) > 0 && Number(fresh.unban_time) <= now)) {
            fresh.banned = false;
            fresh.ban_reason = 0;
            fresh.ban_reason_detail = '';
            await repo.save(fresh);
            continue;
          }

          const reason = banReason || 'Your account has been suspended by the administrator';
          logger.warn(`[tcp][BAN_WATCHER] detected online banned player uid=${uid} -> immediately kicking with in-game notice`);

          // 1. Send Protobuf AntiAddictionHint notification (Protocol 24, Cmd 1)
          const unbanTime = fresh.unban_time ? Number(fresh.unban_time) : (now + 86400 * 30);
          try {
            notify(uid, 24, 1, 'tcp.AntiAddictionHint', {
              account_id: uid,
              title_string: 'Account Banned',
              hint_string: reason,
              play_time: 0,
              ban_mode: 2, // TotalTimeBanMode_ALL
              unban_time: unbanTime,
              age_state: 2  // AgeState_ADULT
            });
          } catch (e) {
            logger.warn(`[tcp] failed to notify AntiAddictionHint uid=${uid}: ${e.message}`);
          }

          // 2. Publish session.revoke so Go match server kicks player from live UDP matches
          const bus = getBus();
          if (bus) {
            bus.publishPS('session.revoke', 'SessionRevoke', { account_id: Number(uid), reason })
              .catch(() => {});
          }

          // 3. Eject TCP socket with CMD.KICK (11) frame
          kick(uid, Buffer.from(reason));
        }
      } catch (e) {
        // fail-safe
      }
    }
  }, BAN_CHECK_INTERVAL_MS);

  if (t.unref) t.unref();
  return t;
}

// Refresh presence TTL for every locally-connected account in one pipeline, so a
// live gateway keeps its uids marked online while a crashed one lets them expire.
function startPresenceHeartbeat() {
  const t = setInterval(() => {
    const bus = getBus();
    if (!bus || !sessions.size) return;
    bus.refreshPresence([...sessions.keys()], PRESENCE_TTL_SEC).catch(() => {});
  }, PRESENCE_REFRESH_MS);
  if (t.unref) t.unref();
  return t;
}

// Subscribe to cross-layer bus events (best-effort; no-op if the bus is disabled):
//  - gw.push: another layer built a MessageNotify for a specific account -> relay it
//    if that client is connected HERE (broadcast across gateways + local filter).
//  - player.updated: a profile changed (usually via the HTTP tier) -> refresh the
//    cached account IN PLACE so the matchmaker's prepare_token carries fresh cosmetics
//    (the queue holds the same object reference, so Object.assign reaches it).
function startBusSubscriptions() {
  const bus = getBus();
  if (!bus) return;

  bus.subscribePS('gw.push', (env) => {
    const m = Bus.payload(env, 'GatewayPush');
    const target = Number(m.target_account_id);
    if (!sessions.has(target)) return; // another node owns this client (or it's offline)
    const content = Buffer.isBuffer(m.content) ? m.content : Buffer.from(m.content || []);
    notifyRaw(target, m.protocol, m.cmd, content);
    logger.info(`[tcp] relay gw.push -> uid=${target} protocol=${m.protocol} cmd=${m.cmd} (${content.length}B)`);
  });

  // session.revoke: the login/main tier (or a moderator action) asks us to kick a
  // specific account — bad signature_md5, ban, forced logout. Kick it if it's
  // connected HERE; another gateway node handles its own sessions.
  bus.subscribePS('session.revoke', (env) => {
    const m = Bus.payload(env, 'SessionRevoke');
    const uid = Number(m.account_id);
    const entry = sessions.get(uid);
    if (!entry) return;

    const reason = String(m.reason || 'account banned');
    logger.info(`[tcp] session.revoke uid=${uid} reason="${reason}" -> sending ban hint and kick`);

    // 1. Send Protobuf AntiAddictionHint notification (Protocol 24, Cmd 1)
    const now = Math.floor(Date.now() / 1000);
    const unbanTime = (entry.account && entry.account.unban_time) ? entry.account.unban_time : (now + 86400 * 30);
    try {
      notify(uid, 24, 1, 'tcp.AntiAddictionHint', {
        account_id: uid,
        title_string: 'Account Banned',
        hint_string: reason,
        play_time: 0,
        ban_mode: 2, // TotalTimeBanMode_ALL
        unban_time: unbanTime,
        age_state: 2  // AgeState_ADULT
      });
    } catch (e) {
      logger.warn(`[tcp] failed to send AntiAddictionHint to uid=${uid}: ${e.message}`);
    }

    // 2. Perform TCP kick
    kick(uid, Buffer.from(reason));
  });

  bus.subscribePS('player.updated', async (env) => {
    const m = Bus.payload(env, 'PlayerUpdated');
    const uid = Number(m.account_id);
    const entry = sessions.get(uid);
    if (!entry) return; // not connected here
    try {
      const fresh = await getRepo().getById(uid);
      if (fresh) {
        Object.assign(entry.account, fresh); // mutate in place — the matchmaker holds this ref
        logger.info(`[tcp] refreshed cached account uid=${uid} (player.updated)`);
      }
    } catch (e) {
      logger.warn(`[tcp] player.updated refresh uid=${uid}: ${e.message}`);
    }
  });

  bus.subscribePS('chat.push', (env) => {
    try {
      const m = Bus.payload(env, 'GatewayPush');
      if (m && m.payload) {
        const target = Number(m.target_account_id || m.target_uid || 0);
        const content = Buffer.isBuffer(m.payload) ? m.payload : Buffer.from(m.payload || []);
        if (target > 0) {
          if (sessions.has(target)) {
            notifyRaw(target, m.protocol || 18, m.subcmd || m.cmd || 2, content);
          }
        } else {
          // World broadcast to all sessions on this gateway
          for (const uid of sessions.keys()) {
            notifyRaw(uid, m.protocol || 18, m.subcmd || m.cmd || 2, content);
          }
        }
      }
    } catch (_) {}
  });

  logger.info('[tcp] bus subscriptions up (gw.push, session.revoke, player.updated, chat.push)');
}

function createGateway() {
  startPresenceHeartbeat();
  startBanWatcher();
  startBusSubscriptions();
  return net.createServer(handleConnection);
}

module.exports = { createGateway, notify, notifyRaw, push, pushRaw, kick, isOnline, onlineCount, sessions };
