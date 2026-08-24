/**
 * MajorRegister  (PlatformRegisterReq -> PlatformRegisterRes / MajorRegisterRes)
 * reference: platform_register @ htpp.py:1903. Basic validation only.
 *
 * Ported verbatim from login.js (handleMajorRegister).
 */

'use strict';

const player = require('../db/player');
const { getRepo } = require('../db/repo');
const gate = require('./_authGate');
const authStore = require('../db/authStore');

async function handleMajorRegister(reqObj, ctx) {
  let openId = player.deriveOpenId(reqObj);

  // Recover the real open_id from the login_token when the client only sends a
  // login_token (re-login after logout). Keying the account by its real open_id
  // keeps the same account across sessions instead of minting a new one.
  if (openId === player.GUEST_OPEN_ID && authStore.isEnabled()) {
    try {
      const loginToken = reqObj.login_token || reqObj.access_token || '';
      const guest = loginToken ? await authStore.guestByAccessToken(loginToken) : null;
      if (guest && guest.open_id) {
        ctx.logger.info(`[login] MajorRegister recovered open_id=${guest.open_id} from login_token`);
        openId = guest.open_id;
      }
    } catch (e) {
      ctx.logger.warn(`[login] MajorRegister open_id recovery failed (non-fatal): ${e.message}`);
    }
  }

  // Registration hardening. NOTE: this request is a PlatformRegisterReq, which
  // carries NEITHER client_version NOR signature_md5 (those live on LoginReq /
  // MajorLogin) — so the version/signature gates do NOT apply here; running them
  // would 403 every register the moment an allow-list is set. Only the
  // registration + ban gates apply. The login token is named `access_token` on
  // this request (it's `login_token` on LoginReq), so read it from there.
  const loginToken = reqObj.access_token || reqObj.login_token || '';
  ctx.logger.info(
    `[login] MajorRegister open_id=${openId} access_token_present=${!!loginToken}`
  );
  const reg = await gate.checkRegistration(openId, loginToken);
  if (reg) return gate.reject(ctx, reg);
  const banned = await gate.checkBan(openId, null);
  if (banned) return gate.reject(ctx, banned);

  // Force createFromLogin to key the account by the (possibly recovered) openId,
  // otherwise it falls back to GUEST_OPEN_ID and mints a new account.
  const account = await getRepo().createFromLogin({ ...(reqObj || {}), open_id: openId });

  // If the auth guest has a game_role (e.g. Discord admin), apply it.
  if (authStore.isEnabled()) {
    try {
      if (account.nickname) {
        await authStore.updateNickname(openId, account.nickname);
      }
      const guest = await authStore.guestByOpenId(openId);
      if (guest && guest.game_role && Number(guest.game_role) > 0) {
        account.role = Number(guest.game_role);
        await getRepo().save(account);
        ctx.logger.info(`[login] MajorRegister uid=${account.uid} applied game_role=${guest.game_role}`);
      }
    } catch (e) {
      ctx.logger.warn(`[login] MajorRegister game_role lookup failed (non-fatal): ${e.message}`);
    }
  }

  ctx.logger.info(`[login] MajorRegister uid=${account.uid} open_id=${account.open_id}`);
  return {
    success: true,
    reason: '',
    account_id: account.uid,
    first_game_open: false,
    br_tutorial_open: false,
    cs_tutorial_open: false
  };
}

module.exports = {
  endpoints: [
    {
      endpoint: 'MajorRegister',
      reqType: 'PlatformRegisterReq',
      resType: 'PlatformRegisterRes',
      handler: handleMajorRegister
    },
    {
      endpoint: 'PlatformRegister',
      reqType: 'PlatformRegisterReq',
      resType: 'PlatformRegisterRes',
      handler: handleMajorRegister
    }
  ]
};
