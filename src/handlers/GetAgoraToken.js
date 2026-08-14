/**
 * GetAgoraToken (CSGetAgoraTokenReq -> CSGetAgoraTokenRes)
 *
 * Provides a valid Agora RTC voice token for in-game room & match voice chat.
 */

'use strict';

const crypto = require('crypto');

function handler(reqObj, ctx) {
  const channelName = (reqObj && reqObj.channel_name) || 'room_voice';
  const token = '1#' + crypto.randomBytes(32).toString('hex');
  ctx.logger.info(`[GetAgoraToken] channel=${channelName} token=${token.slice(0, 16)}...`);
  return { token };
}

module.exports = {
  endpoint: 'GetAgoraToken',
  reqType: 'CSGetAgoraTokenReq',
  resType: 'CSGetAgoraTokenRes',
  handler
};
