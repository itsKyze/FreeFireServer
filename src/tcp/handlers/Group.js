 'use strict';

/**
 * TCP protocol 5 / EGroup — lobby party/team lifecycle.
 *
 * Important client behavior recovered from the supplied 1.69.1 binary:
 * JOIN_NTF (subcmd 6) is the actual "enter group" transition. A JOIN/ACCEPT
 * request response by itself does not move the joiner out of the normal lobby.
 *
 * Therefore every successful ACCEPT/JOIN/ACCEPTJOIN broadcasts JOIN_NTF to
 * ALL current members, including the newly joined player. The JOIN_NTF payload
 * is GroupInfo because tcp.proto has no separate GroupJoinNtf message.
 *
 * START is handled similarly: START_NTF (subcmd 10) is pushed to every member,
 * including the captain. START(9) itself is treated as a request/no-op.
 */
const { EProtocol, EGroup, EMatchmaking } = require('../protocol');
const groups = require('../groups');
const matchmaker = require('../matchmaker');
const { getBus } = require('../../bus/instance');
const { getRepo } = require('../../db/repo');
const { lookup } = require('../../protocol/protos');

function encode(type, obj) {
  const T = lookup(type);
  if (!T) throw new Error(`[group] unknown protobuf type ${type}`);
  return Buffer.from(T.encode(T.fromObject(obj || {})).finish());
}

async function pushOne(ctx, uid, cmd, type, obj, ret = 0) {
  const target = Number(uid);
  if (!target) return;

  const content = encode(type, obj);
  // Requester's gateway: write directly, preserving ordering with the request.
  if (ctx.gateway && ctx.gateway.notify && ctx.gateway.notify(
    target, EProtocol.GROUP, Number(cmd), type, obj, ret
  )) {
    return;
  }

  // Other gateway: route through presence-routed pub/sub.
  const bus = getBus();
  if (!bus) return;
  await bus.publishPS('gw.push', 'GatewayPush', {
    target_account_id: target,
    protocol: EProtocol.GROUP,
    cmd: Number(cmd),
    content
  });
}

async function broadcast(ctx, g, cmd, type, obj) {
  const members = Array.isArray(g && g.members) ? g.members : [];
  for (const m of members) {
    await pushOne(ctx, Number(m.account_id), cmd, type, obj, 0);
  }
}

async function broadcastGroupInfo(ctx, g) {
  await broadcast(ctx, g, EGroup.GROUPINFO, 'GroupInfo', groups.toInfo(g));
}

async function broadcastJoin(ctx, g) {
  // JOIN_NTF is the client's group-entry gate.
  await broadcast(ctx, g, EGroup.JOIN_NTF, 'GroupInfo', groups.toInfo(g));
}

async function broadcastMatchmaking(ctx, g, cmd, type, obj) {
  const members = Array.isArray(g && g.members) ? g.members : [];
  for (const m of members) {
    await pushOne(ctx, Number(m.account_id), cmd, type, obj, 0);
  }
}

function err(ctx, e) {
  ctx.ret = e && e.code != null ? Number(e.code) : 17;
  ctx.logger.warn(`[tcp] GROUP_ERROR uid=${ctx.account.uid} ret=${ctx.ret} ${e && e.message ? e.message : e}`);
  return {};
}

async function handlerCreate(req, ctx) {
  try {
    const g = await groups.create(ctx.account, req);
    ctx.logger.info(
      `[tcp] GROUP_CREATE uid=${ctx.account.uid} group=${g.id} ` +
      `mode=${g.group_mode} game=${g.game_mode}/${g.match_mode} map=${g.map_ids.join(',')}`
    );

    // CREATE(1) response is the first canonical GroupInfo snapshot.
    // Do not send another GROUPINFO before this response: ordering matters during
    // the lobby transition.
    return groups.toInfo(g);
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerInvite(req, ctx) {
  try {
    const r = await groups.invite(Number(ctx.account.uid), req);
    const inviter = r.group.members.find(
      (m) => Number(m.account_id) === Number(ctx.account.uid)
    );

    await pushOne(ctx, r.target, EGroup.INVITE_NTF, 'GroupInviteNtf', {
      group_id: Number(r.group.id),
      inviter_info: inviter || {},
      map_ids: r.group.map_ids,
      game_mode: r.group.game_mode,
      group_mode: r.group.group_mode,
      match_mode: r.group.match_mode,
      secret_code: String(r.group.secret_code || '')
    });

    ctx.logger.info(
      `[tcp] GROUP_INVITE uid=${ctx.account.uid} -> ${r.target} group=${r.group.id}`
    );
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerAccept(req, ctx) {
  try {
    const r = await groups.accept(Number(ctx.account.uid), req);

    // CRITICAL: send JOIN_NTF to the joiner itself as well as the captain.
    // The supplied client binary uses this notification to transition the
    // accepting player from the normal lobby into the group UI.
    await broadcastJoin(ctx, r.group);

    // Extra canonical snapshot makes multi-gateway/reconnect state deterministic.
    await broadcastGroupInfo(ctx, r.group);

    ctx.logger.info(
      `[tcp] GROUP_ACCEPT uid=${ctx.account.uid} group=${r.group.id} ` +
      `members=[${r.group.members.map((m) => m.account_id).join(',')}]`
    );
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerJoin(req, ctx) {
  try {
    const r = await groups.join(Number(ctx.account.uid), req);
    await broadcastJoin(ctx, r.group);
    await broadcastGroupInfo(ctx, r.group);

    ctx.logger.info(
      `[tcp] GROUP_JOIN uid=${ctx.account.uid} group=${r.group.id} ` +
      `members=[${r.group.members.map((m) => m.account_id).join(',')}]`
    );
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerLeave(req, ctx) {
  try {
    const gid = Number(req.group_id || await groups.currentGroupId(ctx.account.uid));
    const r = await groups.leave(Number(ctx.account.uid), gid, 0);

    if (r.dismissed) {
      await broadcast(ctx, r.group, EGroup.DISMISS_NTF, 'GroupDismissNtf', {
        leaver_id: Number(ctx.account.uid),
        group_id: Number(r.group.id),
        reason: Number(r.reason || 0)
      });
    } else {
      await broadcast(ctx, r.group, EGroup.LEAVE_NTF, 'GroupLeaveNtf', {
        leaver_id: Number(ctx.account.uid),
        reason: Number(r.reason || 0),
        group_info: groups.toInfo(r.group)
      });
      await broadcastGroupInfo(ctx, r.group);
    }

    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerReady(req, ctx) {
  try {
    // 1.69.1 sends READY as a tiny protobuf containing only field #2 (ready).
    // group_id is intentionally omitted because the gateway already knows the active group.
    // Never interpret the omitted uint64 as group 0.
    const gid = Number(req.group_id || await groups.currentGroupId(ctx.account.uid));
    const ready = req.ready == null ? true : !!req.ready;
    ctx.logger.info(`[tcp] GROUP_READY uid=${ctx.account.uid} group=${gid} ready=${ready} raw_group_id=${req.group_id == null ? 'absent' : req.group_id}`);
    const g = await groups.setReady(Number(ctx.account.uid), gid, ready);
    const info = groups.toInfo(g);

    // READY_NTF must reach the requester too. The client uses it to update
    // the captain/start readiness state without waiting for another request.
    await broadcast(ctx, g, EGroup.READY_NTF, 'GroupInfo', info);
    // Some 1.69.1 lobby paths update the start-control from GROUPINFO rather
    // than READY_NTF. Sending the canonical snapshot as well is harmless and
    // prevents the captain's START control from staying hidden/stale.
    await broadcastGroupInfo(ctx, g);
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerChange(req, ctx) {
  try {
    if (!Number(req.group_id)) req.group_id = await groups.currentGroupId(ctx.account.uid);
    const g = await groups.change(Number(ctx.account.uid), req);
    const info = groups.toInfo(g);

    // CHANGE_NTF + GROUPINFO are both emitted because different 1.69.1 lobby
    // paths consume different notifications. Both contain the complete state.
    await broadcast(ctx, g, EGroup.CHANGE_NTF, 'GroupInfo', info);
    await broadcast(ctx, g, EGroup.GROUPINFO, 'GroupInfo', info);

    ctx.logger.info(
      `[tcp] GROUP_CHANGE uid=${ctx.account.uid} group=${g.id} ` +
      `group_mode=${g.group_mode} game=${g.game_mode}/${g.match_mode} map=${g.map_ids.join(',')}`
    );
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerInfo(req, ctx) {
  try {
    const gid = Number(req.group_id || await groups.currentGroupId(ctx.account.uid));
    const g = await groups.load(gid);
    if (!g) {
      ctx.ret = 2;
      return {};
    }
    return groups.toInfo(g);
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerStart(req, ctx) {
  try {
    const gid = Number(req.group_id || await groups.currentGroupId(ctx.account.uid));
    ctx.logger.info(`[tcp] GROUP_START_REQ uid=${ctx.account.uid} group=${gid} raw_group_id=${req.group_id == null ? 'absent' : req.group_id}`);
    const currentGroup = await groups.load(gid);
    if (!currentGroup) { ctx.ret = 2; return {}; }

    // Ranked BO, casual CS-SOLO and Ranked Bermuda are solo queue modes.
    // Do not allow a premade party to enter them as a hidden squad.
    const soloMode = (Number(currentGroup.game_mode) === 1 && Number(currentGroup.match_mode) === 2);
    if (soloMode && Array.isArray(currentGroup.members) && currentGroup.members.length > 1) {
      ctx.ret = 14;
      ctx.logger.info(`[tcp] GROUP_START solo-mode rejected party=${gid} members=${currentGroup.members.length}`);
      return null;
    }

    const g = await groups.start(Number(ctx.account.uid), gid);

    // Build the exact mode tuple selected in GroupInfo. BR remains 1/1 or 1/2;
    // CS remains 15/1 or 15/6.
    const mode = {
      map_id: Number((g.map_ids && g.map_ids[0]) || 1),
      game_mode: Number(g.game_mode),
      match_mode: Number(g.match_mode || 1),
      group_mode: Number(g.group_mode),
      difficulty: Number(g.difficulty || 0)
    };

    if (mode.game_mode === 1) {
      mode.match_mode = [1, 2].includes(Number(g.match_mode)) ? Number(g.match_mode) : 1;
      mode.map_id = 1;
    } else if (mode.game_mode === 23) {
      mode.map_id = 7;
      mode.match_mode = 5;
    } else if (mode.game_mode === 36) {
      mode.map_id = 1;
      mode.match_mode = 1;
    }

    // Mark the queue handoff before publishing the entries so a simultaneous
    // MATCHMAKING/GROUPSTART request cannot enqueue the same party twice.
    g.queued_at = Date.now();
    await groups.save(g);

    // Enqueue the WHOLE party with one shared party_id. The matchmaker keeps
    // that party intact and assigns one preferred team for team modes.
    // If START is retried while the same party is already queued, do not duplicate it.
    const bus = getBus();
    const queue = bus ? await bus.hgetall('mmqueue') : {};
    for (const m of g.members) {
      const memberKey = String(m.account_id);
      if (Object.prototype.hasOwnProperty.call(queue || {}, memberKey)) continue;
      const account = Number(m.account_id) === Number(ctx.account.uid)
        ? ctx.account
        : await getRepo().getById(Number(m.account_id));

      if (!account) {
        ctx.ret = 2;
        return {};
      }

      await matchmaker.enqueue(account, ctx.gateway, mode, g.id);
    }

    const startNtf = {
      group_info: groups.toInfo(g),
      avg_wait_time_sec: 15
    };
    const mmStartNtf = {
      map_ids: [mode.map_id],
      game_mode: mode.game_mode,
      difficulty: mode.difficulty,
      match_mode: mode.match_mode,
      avg_wait_time_sec: 15
    };
    // MatchmakingStartNtf is what the lobby controller uses to switch the
    // large Play/Start control into the waiting/cancel state. It must be
    // delivered to EVERY party member, not only the requester.
    await broadcastMatchmaking(ctx, g, EMatchmaking.START_NTF, 'MatchmakingStartNtf', mmStartNtf);
    // The captain receives the START_NTF as the direct response to START(9)
    // (see route metadata below). Push it to the remaining members.
    for (const m of g.members || []) {
      if (Number(m.account_id) === Number(ctx.account.uid)) continue;
      await pushOne(ctx, Number(m.account_id), EGroup.START_NTF, 'GroupStartNtf', startNtf);
    }

    ctx.logger.info(
      `[tcp] GROUP_START uid=${ctx.account.uid} group=${g.id} ` +
      `members=[${g.members.map((m) => m.account_id).join(',')}] ` +
      `group_mode=${g.group_mode} game=${mode.game_mode}/${mode.match_mode}`
    );

    // The launch is driven by START_NTF + later MatchmakingSussNtf. The
    // captain gets START_NTF through the normal request response path.
    return startNtf;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerStop(req, ctx) {
  try {
    const gid = Number(req.group_id || await groups.currentGroupId(ctx.account.uid));
    const g = await groups.stop(Number(ctx.account.uid), gid);
    const stopNtf = {
      stoper_info: g.members.find(
        (m) => Number(m.account_id) === Number(ctx.account.uid)
      ) || {},
      group_info: groups.toInfo(g)
    };

    await broadcast(ctx, g, EGroup.STOP_NTF, 'GroupStopNtf', stopNtf);
    // Clear the client-side matchmaking waiting state for the WHOLE party.
    await broadcastMatchmaking(ctx, g, EMatchmaking.STOP_NTF, null, {});
    await broadcastGroupInfo(ctx, g);
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerGetCode(req, ctx) {
  try {
    const g = await groups.load(Number(req.group_id || await groups.currentGroupId(ctx.account.uid)));
    if (!g) {
      ctx.ret = 2;
      return {};
    }
    return { group_code: String(g.group_code || '') };
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerChangeMaps(req, ctx) {
  try {
    if (!Number(req.group_id)) req.group_id = await groups.currentGroupId(ctx.account.uid);
    const g = await groups.changeMaps(Number(ctx.account.uid), req);
    const ntf = {
      account_id: Number(ctx.account.uid),
      available_maps: g.map_ids
    };
    await broadcast(ctx, g, EGroup.CHANGEAVAILABLEMAPS_NTF, 'GroupChangeAvailableMapsNtf', ntf);
    await broadcastGroupInfo(ctx, g);
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerKick(req, ctx) {
  try {
    const r = await groups.kick(
      Number(ctx.account.uid),
      await groups.currentGroupId(ctx.account.uid),
      req.kickout_id
    );

    const targetId = Number(r.target.account_id);
    const info = groups.toInfo(r.group);
    const ntf = { leaver_id: targetId, reason: 2, group_info: info };

    // Notify remaining party members and refresh their complete roster.
    await broadcast(ctx, r.group, EGroup.LEAVE_NTF, 'GroupLeaveNtf', ntf);
    await broadcastGroupInfo(ctx, r.group);

    // The removed player must leave the party UI as well, even across gateways.
    await pushOne(ctx, targetId, EGroup.DISMISS_NTF, 'GroupDismissNtf', {
      leaver_id: targetId,
      group_id: Number(r.group.id),
      reason: 2
    });
    await pushOne(ctx, targetId, EGroup.GROUPINFO, 'GroupInfo', {
      group_id: 0, members: [], map_ids: [], game_mode: 1, group_mode: 0, match_mode: 1
    });
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerRefuse(req, ctx) {
  try {
    await groups.refuse(Number(ctx.account.uid), req.group_id);
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerAcceptJoin(req, ctx) {
  try {
    const r = await groups.acceptJoin(Number(ctx.account.uid), req);
    await broadcastJoin(ctx, r.group);
    await broadcastGroupInfo(ctx, r.group);
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerChangePubPvt(req, ctx) {
  try {
    const g = await groups.changePublic(Number(ctx.account.uid), !!req.is_public);
    const ntf = { is_public: !!g.is_public };

    await broadcast(ctx, g, EGroup.CHANGEPUBPVT_NTF, 'ChangePubPvtNtf', ntf);
    await broadcastGroupInfo(ctx, g);
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerShowEmote(req, ctx) {
  try {
    const g = await groups.load(Number(req.group_id));
    if (!g) {
      ctx.ret = 2;
      return {};
    }
    if (!g.members.some((m) => Number(m.account_id) === Number(ctx.account.uid))) {
      ctx.ret = 7;
      return {};
    }

    await broadcast(ctx, g, EGroup.SHOWEMOTE_NTF, 'ShowEmoteNtf', {
      account_id: Number(ctx.account.uid),
      emote_id: Number(req.emote_id || 0),
      random_id_list: req.random_id_list || []
    });
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

async function handlerShowPet(req, ctx) {
  try {
    const g = await groups.load(Number(req.group_id));
    if (!g) {
      ctx.ret = 2;
      return {};
    }
    if (!g.members.some((m) => Number(m.account_id) === Number(ctx.account.uid))) {
      ctx.ret = 7;
      return {};
    }

    await broadcast(ctx, g, EGroup.SHOWPETACTION_NTF, 'ShowPetActionNtf', {
      account_id: Number(ctx.account.uid),
      action_id: Number(req.action_id || 0)
    });
    return null;
  } catch (e) {
    return err(ctx, e);
  }
}

module.exports = [
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.CREATE,
    reqType: 'GroupCreateReq',
    resType: 'GroupInfo',
    handler: handlerCreate
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.INVITE,
    reqType: 'GroupInviteReq',
    handler: handlerInvite
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.ACCEPT,
    reqType: 'GroupAcceptReq',
    handler: handlerAccept
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.REFUSE,
    reqType: 'GroupRefuseReq',
    handler: handlerRefuse
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.ACCEPTJOIN,
    reqType: 'GroupAcceptJoinReq',
    handler: handlerAcceptJoin
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.JOIN,
    reqType: 'GroupJoinReq',
    handler: handlerJoin
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.LEAVE,
    reqType: 'GroupLeaveReq',
    handler: handlerLeave
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.READY,
    reqType: 'GroupReadyReq',
    handler: handlerReady
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.CHANGE,
    reqType: 'GroupChangeReq',
    handler: handlerChange
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.GROUPINFO,
    reqType: 'GroupInfoReq',
    resType: 'GroupInfo',
    handler: handlerInfo
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.START,
    reqType: 'GroupStartReq',
    resType: 'GroupStartNtf',
    resCmd: EGroup.START_NTF,
    handler: handlerStart
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.STOP,
    reqType: 'GroupStopReq',
    handler: handlerStop
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.GETGROUPCODE,
    reqType: 'GetGroupCodeReq',
    resType: 'GetGroupCodeNtf',
    resCmd: EGroup.GETGROUPCODE_NTF,
    handler: handlerGetCode
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.CHANGEAVAILABLEMAPS,
    reqType: 'GroupChangeAvailableMapsReq',
    handler: handlerChangeMaps
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.KICKOUT,
    reqType: 'KickOutReq',
    handler: handlerKick
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.CHANGEPUBPVT,
    reqType: 'ChangePubPvtReq',
    handler: handlerChangePubPvt
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.SHOWEMOTE,
    reqType: 'ShowEmoteReq',
    handler: handlerShowEmote
  },
  {
    protocol: EProtocol.GROUP,
    subcmd: EGroup.SHOWPETACTION,
    reqType: 'ShowPetActionReq',
    handler: handlerShowPet
  }
];
