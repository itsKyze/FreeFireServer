'use strict';

/**
 * Anti-Addiction & Moderation Notification Service
 *
 * Sends real-time AntiAddictionHint and AntiAddictionPlayerInfoNtf packets
 * via the TCP Gateway / Event Bus to the client.
 */

const { getBus } = require('../bus/instance');
const { lookup } = require('../protocol/protos');
const { EProtocol, EAntiAddiction } = require('./protocol');
const logger = require('../logger');

/**
 * Send an AntiAddictionHint popup to an account.
 *
 * @param {number|string} accountId - Target player UID
 * @param {Object} options
 * @param {string} options.title - Popup title in English (e.g. "Account Notice")
 * @param {string} options.hint - Detailed reason/message in English
 * @param {number} [options.banMode=2] - Ban mode: 0=None, 1=Ranking, 2=All
 * @param {number} [options.unbanTime=0] - Unban Unix timestamp
 * @param {number} [options.playTime=0] - Current daily playtime seconds
 * @param {number} [options.ageState=2] - AgeState: 1=Underage, 2=Adult
 */
async function sendAntiAddictionHint(accountId, options = {}) {
  const uid = Number(accountId);
  if (!uid) return false;

  const bus = getBus();
  if (!bus) {
    logger.warn(`[antiaddiction] Event bus not available to push hint to ${uid}`);
    return false;
  }

  const T = lookup('AntiAddictionHint');
  if (!T) {
    logger.warn('[antiaddiction] AntiAddictionHint protobuf message not found');
    return false;
  }

  try {
    const payload = {
      account_id: uid,
      title_string: options.title || 'Security Notice',
      hint_string: options.hint || 'Your account access has been restricted.',
      play_time: options.playTime || 0,
      ban_mode: options.banMode !== undefined ? options.banMode : 2,
      unban_time: options.unbanTime || 0,
      age_state: options.ageState || 2
    };

    const content = Buffer.from(T.encode(T.fromObject(payload)).finish());

    await bus.publishPS('gw.push', 'GatewayPush', {
      target_account_id: uid,
      protocol: EProtocol.ANTIADDICTION,
      cmd: EAntiAddiction.HINT_NTF || 1,
      content
    });

    logger.info(`[antiaddiction] Pushed AntiAddictionHint -> uid=${uid} (mode=${payload.ban_mode})`);
    return true;
  } catch (err) {
    logger.error(`[antiaddiction] Failed to push hint to ${uid}: ${err.message}`);
    return false;
  }
}

/**
 * Send an AntiAddictionPlayerInfoNtf notification to a team/friend when adding a player.
 *
 * @param {number|string} targetAccountId - Recipient player UID
 * @param {string} nickName - Target player's nickname
 * @param {number} [banMode=0] - Ban/Restriction status
 */
async function sendPlayerAntiAddictionNtf(targetAccountId, nickName, banMode = 0) {
  const uid = Number(targetAccountId);
  if (!uid) return false;

  const bus = getBus();
  if (!bus) return false;

  const T = lookup('AntiAddictionPlayerInfoNtf');
  if (!T) return false;

  try {
    const payload = {
      nick_name: nickName || '',
      ban_mode: banMode
    };

    const content = Buffer.from(T.encode(T.fromObject(payload)).finish());

    await bus.publishPS('gw.push', 'GatewayPush', {
      target_account_id: uid,
      protocol: EProtocol.ANTIADDICTION,
      cmd: 2, // Player Info NTF
      content
    });

    logger.info(`[antiaddiction] Pushed PlayerInfoNtf -> uid=${uid} (target=${nickName})`);
    return true;
  } catch (err) {
    logger.warn(`[antiaddiction] Failed to push player info ntf: ${err.message}`);
    return false;
  }
}

module.exports = {
  sendAntiAddictionHint,
  sendPlayerAntiAddictionNtf
};
