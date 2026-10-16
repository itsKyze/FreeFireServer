/**
 * MajorModifyNickname (CSModifyNicknameReq -> CSModifyNicknameRes)
 *
 * Free Fire 1.69.1 nickname change.
 * Cost: 800 diamonds (the server stores diamonds as `gems`).
 *
 * This endpoint is intentionally handled by the LOGIN server: the endpoint is
 * command 126 / 0x7e and the login router can resolve the authenticated bearer
 * token just like the other post-login requests.
 */
'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');

const NICKNAME_COST = 800;
const MIN_NICKNAME_LENGTH = 2;
const MAX_NICKNAME_LENGTH = 16;

function fail(ctx, status, message) {
  ctx.logger.warn(`[nickname] uid=${ctx.account && ctx.account.uid} rejected: ${message}`);
  // The protobuf response has no error field, so use the HTTP status for
  // validation/payment failures instead of pretending the rename succeeded.
  if (ctx.res && !ctx.res.headersSent) {
    ctx.res.status(status).type('text/plain').send(message);
  }
  return undefined;
}

async function handleMajorModifyNickname(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return fail(ctx, 401, 'UNAUTHORIZED');

  const nickname = String(reqObj.nickname || '').trim();
  if (!nickname) return fail(ctx, 400, 'NICKNAME_EMPTY');
  if ([...nickname].length < MIN_NICKNAME_LENGTH) {
    return fail(ctx, 400, 'NICKNAME_TOO_SHORT');
  }
  if ([...nickname].length > MAX_NICKNAME_LENGTH) {
    return fail(ctx, 400, 'NICKNAME_TOO_LONG');
  }

  // Keep the account's existing nickname unchanged when the client sends the
  // same value; importantly, do not charge the player for a no-op.
  if (nickname === String(account.nickname || '').trim()) {
    ctx.logger.info(`[nickname] uid=${account.uid} unchanged nickname="${nickname}"`);
    return { nickname: account.nickname || nickname };
  }

  // Names are unique on the game server. searchByNickname is a bounded lookup,
  // so an exact comparison is performed against every returned candidate.
  const ids = await getRepo().searchByNickname(nickname);
  const candidateAccounts = await getRepo().getByIds(ids);
  const duplicate = candidateAccounts.some((a) =>
    Number(a.uid) !== Number(account.uid) &&
    String(a.nickname || '').trim().toLocaleLowerCase() === nickname.toLocaleLowerCase()
  );
  if (duplicate) return fail(ctx, 409, 'NICKNAME_TAKEN');

  const currentGems = Number(account.gems != null
    ? account.gems
    : (account.wallet && account.wallet.gems != null ? account.wallet.gems : 0));

  if (!Number.isFinite(currentGems) || currentGems < NICKNAME_COST) {
    return fail(ctx, 400, 'INSUFFICIENT_GEMS');
  }

  const oldNickname = account.nickname || '';
  account.nickname = nickname;
  account.gems = currentGems - NICKNAME_COST;

  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.gems = account.gems;

  // Router performs the final repository save after the handler returns.
  ctx.savePlayer();

  ctx.logger.info(
    `[nickname] uid=${account.uid} changed "${oldNickname}" -> "${nickname}"; gems ${currentGems} -> ${account.gems}`
  );

  return { nickname };
}

module.exports = {
  endpoint: 'MajorModifyNickname',
  reqType: 'CSModifyNicknameReq',
  resType: 'CSModifyNicknameRes',
  handler: handleMajorModifyNickname
};
