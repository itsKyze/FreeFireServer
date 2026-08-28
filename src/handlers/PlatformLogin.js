/**
 * PlatformLogin endpoint  (LoginReq -> MajorLoginRes)  [public]
 *
 * Deprecated alias that behaves like MajorLogin (reference: platform_login @
 * htpp.py:2375 -> major_login). Ported from login.js (handleLoginAlias ->
 * handleMajorLogin), preserving the hand-tuned 404/no-auto-create behavior.
 *
 * LOOK UP the account by open_id only. If it does NOT exist, return HTTP 404 —
 * the client interprets that as "not registered" and opens the register screen,
 * then calls MajorRegister with the chosen nickname. (Matches the reference:
 * _validate_login_common returns make_404_response when the account is missing,
 * htpp.py:2164-2166.) DO NOT auto-create here.
 *
 * When the account exists, issue + STORE a fresh login token so
 * player.getByToken() resolves it on subsequent authed endpoints, and return
 * the region/token/server_url bundle the client needs to proceed to
 * GetLoginData. (reference: major_login @ htpp.py:2201)
 */

'use strict';

const player = require('../db/player');
const { getRepo } = require('../db/repo');
const gate = require('./_authGate');
const authStore = require('../db/authStore');
const { DEFAULT_REGION, TOKEN_TTL, nowSecs, newToken, serverUrl } = require('./_shared');

async function handleMajorLogin(reqObj, ctx) {
  let openId = player.deriveOpenId(reqObj);

  // Recover the real open_id from the login_token (re-login after logout) so we
  // don't fall back to GUEST_OPEN_ID and prompt a brand-new account. Best-effort.
  if (openId === player.GUEST_OPEN_ID && authStore.isEnabled()) {
    try {
      const loginToken = reqObj.login_token || reqObj.access_token || '';
      const guest = loginToken ? await authStore.guestByAccessToken(loginToken) : null;
      if (guest && guest.open_id) {
        ctx.logger.info(`[login] PlatformLogin recovered open_id=${guest.open_id} from login_token`);
        openId = guest.open_id;
      }
    } catch (e) {
      ctx.logger.warn(`[login] PlatformLogin open_id recovery failed (non-fatal): ${e.message}`);
    }
  }

  // Same login hardening as MajorLogin (this is the deprecated alias). All gates
  // OFF/safe by default — see config.auth.
  ctx.logger.info(
    `[login] PlatformLogin open_id=${openId} client_version="${reqObj.client_version || ''}" signature_md5="${reqObj.signature_md5 || ''}"`
  );
  const gated = await gate.runLoginGate(reqObj, openId);
  if (gated) return gate.reject(ctx, gated);

  const account = await getRepo().getByOpenId(openId);
  if (!account) {
    ctx.logger.info(`[login] MajorLogin open_id=${openId} -> 404 (not registered, client will register)`);
    ctx.res.status(404).type('text/plain').end();
    return undefined;
  }

  const now = nowSecs();
  const banReason = String(account.ban_reason_detail || account.ban_reason || '');
  const isFalsePositive = banReason.includes('TELEPORT_HACK') || banReason.includes('SPEED_HACK') || banReason.includes('anticheat') || banReason.includes('teleport');

  if (account.banned === true && (isFalsePositive || (account.unban_time && Number(account.unban_time) > 0 && Number(account.unban_time) <= now))) {
    account.banned = false;
    account.ban_reason = 0;
    account.ban_reason_detail = '';
    account.ban_time = 0;
    account.ban_duration = 0;
    account.unban_time = 0;
  }

  const token = newToken();
  account.token = token;
  account.token_created_at = now;
  if (reqObj.device_id) account.device_id = String(reqObj.device_id);
  if (reqObj.client_version) account.client_version = String(reqObj.client_version);
  await getRepo().save(account);

  // If the auth guest has a game_role (e.g. Discord admin), apply it.
  if (authStore.isEnabled()) {
    try {
      const guest = await authStore.guestByOpenId(openId);
      if (guest && guest.game_role && Number(guest.game_role) > 0) {
        const gr = Number(guest.game_role);
        if (account.role !== gr) {
          account.role = gr;
          await getRepo().save(account);
          ctx.logger.info(`[login] PlatformLogin uid=${account.uid} applied game_role=${gr}`);
        }
      }
    } catch (e) {
      ctx.logger.warn(`[login] PlatformLogin game_role lookup failed (non-fatal): ${e.message}`);
    }
  }

  const region = account.region || '';

  ctx.logger.info(
    `[login] PlatformLogin uid=${account.uid} open_id=${account.open_id} region="${region}" banned=${account.banned || false}`
  );

  return {
    account_id: account.uid,
    lock_region: region,
    noti_region: region,
    ip_region: region || DEFAULT_REGION,
    agora_environment: '',
    new_active_region: region,
    recommend_regions: [DEFAULT_REGION],
    token,
    ttl: TOKEN_TTL,
    server_url: serverUrl(ctx),
    emulator_score: 0,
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

// PlatformLogin / Login: deprecated aliases that behave like MajorLogin
// (reference: platform_login @ htpp.py:2375 -> major_login).
function handleLoginAlias(reqObj, ctx) {
  return handleMajorLogin(reqObj, ctx);
}

module.exports = {
  endpoint: 'PlatformLogin',
  reqType: 'LoginReq',
  resType: 'MajorLoginRes',
  handler: handleLoginAlias
};
