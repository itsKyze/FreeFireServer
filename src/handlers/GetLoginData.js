/**
 * GetLoginData  (LoginReq -> proto.LoginRes)  [Bearer auth]
 *
 * Returns the full account snapshot the client needs to enter the lobby.
 */

'use strict';

const config = require('../../config/default');
const { getLocalIp } = require('../utils/address');
const gate = require('./_authGate');
const { requireAccount, nowSecs, serverUrl, DEFAULT_REGION } = require('./_shared');

async function handleGetLoginData(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const maintenanceDecision = gate.checkMaintenance ? gate.checkMaintenance() : null;
  if (maintenanceDecision) return gate.reject(ctx, maintenanceDecision, account.uid);

  const sig = gate.checkSignature(reqObj);
  if (sig) return gate.reject(ctx, sig, account.uid);

  const localIp = await getLocalIp();
  const region = account.region || DEFAULT_REGION;

  const p = (config.protocol) || {};
  const d = (config.domains) || {};
  const PUBLIC_IP = process.env.PUBLIC_IP || '';
  const reqHost = (ctx.req.headers.host || '').split(':')[0] || '';
  const fallbackHost = PUBLIC_IP || reqHost || localIp || '127.0.0.1';
  const tcpHost = PUBLIC_IP || d.tcp || fallbackHost;
  const matchHost = PUBLIC_IP || d.match || fallbackHost;
  const gameServerIp = `${matchHost}:${p.gameServerPort || '10100'}`;
  const notificationChannel = `${tcpHost}:${(config.ports && config.ports.tcp) || p.notificationPort || '10300'}`;
  // Direct chat to the active notification channel (TCP gateway)
  const chatAddr = notificationChannel;

  ctx.logger.info(`[login] GetLoginData uid=${account.uid} region="${region}" game=${gameServerIp} noti=${notificationChannel}`);

  const now = nowSecs();

  return {
    account_id: account.uid,
    account_type: account.account_type || 0,
    region: region,
    nickname: account.nickname || 'Player',
    create_at: account.created_at ? Math.floor(account.created_at / 1000) : now,
    level: Math.max(Number(account.level) || 1, 25),
    exp: Math.max(Number(account.exp) || 0, 100000),
    chat_server: 1,
    coins: account.coins || 999999,
    gems: account.gems || 999999,
    notification_channel: notificationChannel,
    voice_server: 1,
    voice_type: 1,
    event_log_url: serverUrl(ctx) + '/',
    region_id_mapping: [{ id: 1, region }],
    clan_id: (account.clan && account.clan.id) || 0,
    server_time: nowSecs(),
    noti_region: region,
    role: (account.role != null && account.role <= 1) ? account.role : 0,
    is_emulator: false,
    queue_position: 0,
    need_waiting_secs: 0,
    has_elite_pass: true,
    badge_id: account.ep_badge_id || (1001000000 + (account.ep_event_id || Number(process.env.EP_EVENT_ID) || 46)),
    badge_cnt: account.ep_badge_count || 999,
    chat_addr: chatAddr,
    game_server_node_manager: [
      { region, node_name: 'node1', server_ip: gameServerIp, is_default: true, warn_capacity: 1000 }
    ],
    show_rank: true,
    elite_pass_basic_info: {
      owned_pass: true,           // Elite Pass enabled (single pass)
      owned_fp_challenge: false,   // Elite Pass Plus disabled (hides second pass tab)
      ep_event_id: account.ep_event_id || Number(process.env.EP_EVENT_ID) || 44,
      start_time: account.ep_start_time || (now - 30 * 86400),
      end_time: account.ep_end_time || (now + 365 * 86400),
      ep_badge: account.ep_badge_id || (1001000000 + (account.ep_event_id || Number(process.env.EP_EVENT_ID) || 46)),
      gold_limit_improved: 1000,
      badge_cnt: account.ep_badge_count || 999
    },
    rank_info: {
      account_id: account.uid,
      season_id: 24,
      rank: account.rank || 21,
      max_rank: account.rank || 21,
      ranking_points: account.ranking_points || 3200,
      show_rank: true,
      match_token_num: 100,
      ranking_bot_points: 0,
      peak_rank_pos: 1
    },
    cs_rank_info: {
      account_id: account.uid,
      season_id: 15,
      rank: account.cs_rank || 21,
      max_rank: account.cs_rank || 21,
      ranking_points: account.cs_ranking_points || 3200,
      show_rank: true,
      match_token_num: 100,
      ranking_bot_points: 0,
      peak_rank_pos: account.cs_peak_rank_pos || 1
    },
    return_at: 0,
    network_log_url: serverUrl(ctx) + '/',
    ping_addr_desc_list: [
      { ip: matchHost, is_traceroute: false }
    ],
    ip_region: "https://brnetwork.ggblueshark.com/",
    ranking_peak_threshold: 0,
    last_login_at: account.token_created_at || 0,
    is_anti_addiction_open: process.env.ANTI_ADDICTION_OPEN === 'true' || (config.antiAddiction && config.antiAddiction.enabled) || false,
    age_state: account.age_state || 2,
    ab_test_choices: { choices: [] },
    mem_value: '',
    register_variant: 0,
    weapon_rack: { weapon_ids: (account.weapon_rack && account.weapon_rack.weapon_ids) || [] },
    vehicle_display: 0,
    gloo_display: 0,
    clan_channel_secret: (account.clan && account.clan.channel_secret) || '',
    check_name: [],
    skyboard_display: 0,
    mic_muted_seconds: 0,
    is_optional_item_ab_test: false,
    ...(account.banned ? {
      blacklist: {
        ban_reason: Number(account.ban_reason) || 3,
        expire_duration: (account.unban_time && Number(account.unban_time) > now)
          ? (Number(account.unban_time) - now)
          : (Number(account.ban_duration) || 2592000),
        ban_time: Number(account.ban_time) || now
      }
    } : {})
  };
}

module.exports = {
  endpoint: 'GetLoginData',
  reqType: 'LoginReq',
  resType: 'LoginRes',
  handler: handleGetLoginData
};
