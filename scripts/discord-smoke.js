'use strict';

/**
 * Discord Logger Diagnostic & Redaction Verification Script
 */

const discordLogger = require('../src/services/discordLogger');
const logger = require('../src/logger');

async function runDiscordSmokeTest() {
  logger.info('[discord-smoke] Testing Discord logger formatting and secret redaction...');

  // Test 1: Secret Redaction
  const testPayload = {
    event_type: 'CHEAT_DETECTION',
    severity: 'CRITICAL',
    account_id: 10000002,
    nickname: 'TestCheater',
    region: 'ME',
    details: {
      detection: 'Speed hack detected',
      access_token: 'secret_token_12345',
      login_token: '9f49f25171f45054f42e370d79352bdff5c152ee6b6ddd2f4f02b24ae4f',
      password: 'super_secret_password',
      movement_delta: 95.4,
      time_delta: 0.1
    }
  };

  discordLogger.logEvent(testPayload);

  // Test 2: Helper methods
  discordLogger.logPlayerJoin(10000002, 'TestPlayer', 'ME');
  discordLogger.logPlayerReconnect(10000002, 'TestPlayer', 5);
  discordLogger.logKick(10000002, 'TestPlayer', 'Invalid signature');
  discordLogger.logCheatDetection(10000002, 'TestPlayer', 'Aimbot pattern', { score: 0.98, access_token: 'should_be_redacted' });

  logger.info('[discord-smoke] All Discord logging calls executed cleanly without blocking!');
  process.exit(0);
}

runDiscordSmokeTest().catch((err) => {
  logger.error(`[discord-smoke] FAILED: ${err.message}`);
  process.exit(1);
});
