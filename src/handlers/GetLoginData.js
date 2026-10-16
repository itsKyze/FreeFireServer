/**
 * GetLoginData  (LoginReq -> proto.LoginRes)  [Bearer auth]
 *
 * Ported verbatim from login.js (handleGetLoginData).
 *
 * Returns the full account snapshot the client needs to enter the lobby.
 * Resolved 1.70 response type: proto.LoginRes (the message in ServiceMessage-
 * TypeHTTP carrying account_id/nickname/level/region/clan_id/coins/gems/
 * notification_channel/rank_info/elite_pass_basic_info — see
 * protocol/protos/proto.proto:12169). (reference: get_login_data @ htpp.py:2295,
 * AccountResponseEncoder.)
 */

'use strict';

const config = require('../../config/default');
const { getLocalIp } = require('../utils/address');
const gate = require('./_authGate');
const { requireAccount, nowSecs, serverUrl, DEFAULT_REGION } = require('./_shared');
const { ensureCurrentBadge, CURRENT_BADGE_ID, CURRENT_EP_EVENT_ID } = require('../ep/badges');

async function handleGetLoginData(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {}; // router already guards, but stay defensive.

  // Enforce the signature_md5 allow-list + account bans here too (the user asked
  // for signature_md5 checks on both /MajorLogin and /GetLoginData). Both gates
  // are OFF/safe by default — see config.auth.
  const sig = gate.checkSignature(reqObj);
  if (sig) return gate.reject(ctx, sig, account.uid);
  const banned = await gate.checkBan(account.open_id, account);
  if (banned) return gate.reject(ctx, banned, account.uid);

  // Clan membership is relationally authoritative. Hydrate the complete clan
  // object before building LoginRes so the client-side UI model starts with the
  // same clan_id/name/owner as GetClanInfoByClanID. The old implementation only
  // copied clan_id, which left UIModelClan at its built-in "GUILD NAME HERE" state.
  const repo = require('../db/repo').getRepo();
  try {
    const relationalClanId = repo.getClanIdByAccountId ? await repo.getClanIdByAccountId(Number(account.uid)) : 0;
    if (relationalClanId) {
      const c = repo.getClanById ? await repo.getClanById(relationalClanId) : null;
      if (c) {
        const m = c.meta && typeof c.meta === 'object' ? c.meta : {};
        account.clan_id = Number(c.clan_id);
        account.clan_name = String(c.name || '');
        account.clan = {
          id: Number(c.clan_id), name: String(c.name || ''), role: Number(c.owner_id) === Number(account.uid) ? 1 : 0,
          rank: 1, points: Number(m.honor_point || 0), members: []
        };
        ctx.savePlayer();
      }
    } else if (Number(account.clan_id || 0)) {
      account.clan_id = 0; account.clan_name = '';
      account.clan = { id: 0, name: '', role: 0, rank: 0, points: 0, members: [] };
      ctx.savePlayer();
    }
  } catch (e) {
    ctx.logger.warn(`[login] clan hydration uid=${account.uid}: ${e.message}`);
  }

  const badgeState = ensureCurrentBadge(account);
  if (badgeState.changed && typeof ctx.savePlayer === 'function') ctx.savePlayer();

  const localIp = await getLocalIp();
  const region = account.region || DEFAULT_REGION;

  // Realtime endpoints the client connects to after login (LoginRes carries them).
  const p = (config.protocol) || {};
  const d = (config.domains) || {};
  // Fallback host when no public host is configured: the detected LAN IP, else the
  // request host, else localhost (local dev).
  const requestHost = ((ctx.req.headers.host || '').split(':')[0]) || '';
  const fallbackHost =
    localIp ||
    requestHost ||
    '127.0.0.1';
  // Prefer the configured PUBLIC host so we never hand the client the container's
  // internal IP (e.g. 10.0.0.x behind the edge):
  //   TCP_PUBLIC_HOST   -> notification channel (the TCP gateway)
  //   MATCH_PUBLIC_HOST -> realtime UDP match server (+ its ping probe)
  const tcpHost = d.tcp || fallbackHost;
  const matchHost = d.match || fallbackHost;
  const gameServerIp = `${matchHost}:${p.gameServerPort || '10100'}`;
  // Text chat is a raw TCP service. Never fall back to the HTTP request host when
  // CHAT_PUBLIC_HOST is unset: that commonly points at main/login and makes the
  // client silently connect to a closed TCP port. Prefer explicit CHAT_PUBLIC_HOST,
  // then the shared TCP public host, then configured realtime host.
  // IMPORTANT in Docker: localIp is normally the container address (172.x),
  // which is unreachable from the phone. For the chat socket the HTTP request
  // host is a safe last-resort public hostname; only use localIp when there was
  // no Host header at all.
  const chatFallbackHost = requestHost || localIp || '127.0.0.1';
  const chatHost = process.env.CHAT_PUBLIC_HOST || d.chat || process.env.TCP_PUBLIC_HOST || d.tcp || p.realtimeHost || chatFallbackHost;
  const chatPort = p.chatPort || process.env.CHAT_PORT || '10200';
  const chatAddr = `${chatHost}:${chatPort}`;
  // TCP gateway the client opens for server push — single-sourced from ports.tcp.
  const notificationChannel = `${tcpHost}:${(config.ports && config.ports.tcp) || p.notificationPort || '10300'}`;

  ctx.logger.info(`[login] GetLoginData uid=${account.uid} region="${region}" game=${gameServerIp}`);

  return {
    account_id: account.uid,
    account_type: account.account_type,
    region: region,
    nickname: account.nickname || 'Player',
    create_at: account.created_at ? Math.floor(account.created_at / 1000) : nowSecs(),
    level: account.level,
    exp: account.exp,
    chat_server: 1,
    coins: account.coins,
    gems: account.gems,
    notification_channel: notificationChannel,
    voice_server: 1,
    voice_type: 1,
    event_log_url: serverUrl(ctx) + '/',
    region_id_mapping: [{ id: 1, region }],
    clan_id: Number(account.clan_id || (account.clan && account.clan.id) || 0),
    server_time: nowSecs(),
    noti_region: region,
    role: account.role,
    is_emulator: false,
    // queue gate: ProcessLastLoginRes treats a non-zero need_waiting_secs as
    // "in login queue" -> shows a queue popup and re-requests login every 5s.
    // Both MUST be 0 to enter the lobby.
    queue_position: 0,
    need_waiting_secs: 0,
    has_elite_pass: !!account.elite_pass,
    badge_id: CURRENT_BADGE_ID,
    badge_cnt: badgeState.currentCount,
    chat_addr: chatAddr,
    // 1.70 replaces the old single game_server_id with a node list; the client
    // connects to the realtime game server using this.
    game_server_node_manager: [
      { region, node_name: 'node1', server_ip: gameServerIp, is_default: true, warn_capacity: 1000 }
    ],
    show_rank: true,
    elite_pass_basic_info: {
      owned_pass: !!account.elite_pass,
      ep_event_id: CURRENT_EP_EVENT_ID,
      start_time: account.ep_start_time,
      end_time: account.ep_end_time,
      ep_badge: CURRENT_BADGE_ID,
      gold_limit_improved: badgeState.currentCount,
      owned_fp_challenge: !!account.elite_pass,
      badge_cnt: badgeState.currentCount
    },
    rank_info: {
      account_id: account.uid,
      // Generic rank_info is the Battle Royale ranking. BO/CS uses its own
      // CSPlayerCSRankingInfo path and must not overwrite this season id.
      season_id: Number(account.br_ranking_season_id || 1),
      rank: account.rank || 1,
      max_rank: account.rank || 1,
      ranking_points: account.ranking_points || 0,
      show_rank: true,
      // last_season_info intentionally OMITTED — see GetPlayerRankingInfo: a
      // prior season triggers the past-season popup whose particle animation
      // crashes the 1.70 client. Fresh accounts have no completed prior season.
      match_token_num: 0,
      ranking_bot_points: 0,
      peak_rank_pos: 0
    },
    return_at: 0,
    network_log_url: serverUrl(ctx) + '/',
    ping_addr_desc_list: [
      {ip: matchHost, is_traceroute: false}
    ],
    ip_region: "https://brnetwork.ggblueshark.com/",
    ranking_peak_threshold: 0,
    last_login_at: account.token_created_at || 0,
    is_anti_addiction_open: false,
    // --- remaining LoginRes fields ---------------------------------------
    // NOTE: proto3 does not put default scalars (0 / "" / false) on the wire,
    // so the zero-valued ones below won't appear in a defaults:false decode —
    // the client reads them as their defaults regardless. They are listed for
    // completeness; message/enum fields ARE emitted so the client sees them.

    age_state: 2,                       // tcp.AgeState ADULT (avoids under-age limits)
    ab_test_choices: { choices: [] },
    mem_value: '',
    register_variant: 0,
    weapon_rack: { weapon_ids: (account.weapon_rack && account.weapon_rack.weapon_ids) || [] },
    vehicle_display: Number(account.vehicle_display || 0),
    gloo_display: Number(account.selected_items && account.selected_items.gloo_display || 0),
    clan_channel_secret: (account.clan && account.clan.channel_secret) || '',
    check_name: [],
    skyboard_display: Number(account.skyboard_display || (account.lobby_display && account.lobby_display.skyboard_display_id) || 0),
    mic_muted_seconds: 0,
    is_optional_item_ab_test: false
    // blacklist (field 49) intentionally OMITTED: a non-null blacklist makes the
    // client (ProcessLastLoginRes) treat the account as forbidden.
  };
}

module.exports = {
  endpoint: 'GetLoginData',
  reqType: 'LoginReq',
  resType: 'LoginRes',
  handler: handleGetLoginData
};
