/**
 * GetAgoraToken (CSGetAgoraTokenReq -> CSGetAgoraTokenRes)
 *
 * Provides a valid Agora RTC voice token for in-game room & match voice chat.
 *
 * IMPORTANT — real Agora credentials are required for mic/mute to actually work.
 * The Agora RTC SDK on the client validates this token's HMAC signature against
 * your project's App Certificate. A random/fake string (the previous implementation)
 * is silently rejected by the SDK — the mic UI opens but no audio connection is
 * ever made, which is why "mute" and "open mic" appeared broken with no error.
 *
 * SETUP REQUIRED:
 *   1. Create a free project at https://console.agora.io
 *   2. Enable "App Certificate" (Primary Certificate) for the project — RTC
 *      tokens cannot be generated without one.
 *   3. Add to your .env file:
 *        AGORA_APP_ID=your_app_id_here
 *        AGORA_APP_CERTIFICATE=your_app_certificate_here
 *   4. Install the official token package:
 *        npm install agora-token
 *
 * Without steps 1-4, this handler falls back to returning an empty token and
 * logs a warning — the client will still fail to connect to voice, but at
 * least it fails loudly in the server log instead of silently.
 */

'use strict';

const AGORA_APP_ID = process.env.AGORA_APP_ID || '';
const AGORA_APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE || '';
const TOKEN_TTL_SECONDS = 24 * 60 * 60; // 24h — matches typical lobby+match session length

let RtcTokenBuilder = null;
let RtcRole = null;
try {
  // Lazy require so the server still boots if the package isn't installed yet —
  // we only need it when a token is actually requested.
  ({ RtcTokenBuilder, RtcRole } = require('agora-token'));
} catch (e) {
  // Package not installed — handled per-request below with a clear log line.
}

function handler(reqObj, ctx) {
  const channelName = (reqObj && reqObj.channel_name) || 'room_voice';
  const uid = Number((ctx && ctx.account && (ctx.account.uid || ctx.account.account_id)) || 0);

  if (!AGORA_APP_ID || !AGORA_APP_CERTIFICATE) {
    ctx.logger.warn(
      `[GetAgoraToken] AGORA_APP_ID / AGORA_APP_CERTIFICATE not set in environment — ` +
      `returning empty token for channel=${channelName}. Voice chat will NOT connect ` +
      `until real Agora credentials are configured (see comment at top of this file).`
    );
    return { token: '' };
  }

  if (!RtcTokenBuilder) {
    ctx.logger.warn(
      `[GetAgoraToken] "agora-token" package is not installed — run ` +
      `"npm install agora-token" — returning empty token for channel=${channelName}.`
    );
    return { token: '' };
  }

  const expireTs = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  const token = RtcTokenBuilder.buildTokenWithUid(
    AGORA_APP_ID,
    AGORA_APP_CERTIFICATE,
    channelName,
    uid,
    RtcRole.PUBLISHER,
    expireTs,
    expireTs
  );

  ctx.logger.info(`[GetAgoraToken] issued real token uid=${uid} channel=${channelName} expires=${expireTs}`);
  return { token };
}

module.exports = {
  endpoint: 'GetAgoraToken',
  reqType: 'CSGetAgoraTokenReq',
  resType: 'CSGetAgoraTokenRes',
  handler
};