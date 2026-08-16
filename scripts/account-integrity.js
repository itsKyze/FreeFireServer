'use strict';

/**
 * Account Integrity & Visibility Diagnostic Verification Script
 * Validates that newly registered accounts are fully initialized,
 * indexed for search, and discoverable in social and leaderboard systems.
 */

const { getRepo } = require('../src/db/repo');
const logger = require('../src/logger');

async function runIntegrityCheck() {
  logger.info('[integrity] Starting account integrity and visibility check...');
  const repo = getRepo();

  const testOpenId = `test-openId-${Date.now()}`;
  const testNickname = `Tester_${Math.floor(Math.random() * 10000)}`;

  // 1. Create account
  const account = await repo.createFromLogin({
    open_id: testOpenId,
    nickname: testNickname,
    open_id_type: 4,
    client_version: '1.70.4'
  });

  if (!account || !account.uid) {
    throw new Error('[integrity] Failed: Account creation returned null or missing uid');
  }
  logger.info(`[integrity] Step 1 PASS: Created account uid=${account.uid} open_id=${account.open_id}`);

  // 2. Fetch by ID
  const fetched = await repo.getById(account.uid);
  if (!fetched || fetched.nickname !== testNickname) {
    throw new Error(`[integrity] Failed: Fetch by ID uid=${account.uid} mismatch`);
  }
  logger.info(`[integrity] Step 2 PASS: Fetched account by ID successfully (region=${fetched.region})`);

  // 3. Search Indexing
  const searchHits = await repo.searchByNickname(testNickname.substring(0, 5));
  if (!searchHits.includes(Number(account.uid))) {
    throw new Error(`[integrity] Failed: Search for nickname "${testNickname}" did not find uid=${account.uid}`);
  }
  logger.info(`[integrity] Step 3 PASS: Search indexing verified (uid=${account.uid} found in search hits)`);

  // 4. Leaderboard Visibility
  const leaderboard = await repo.getLeaderboard(fetched.region || 'ME', 100, 0);
  const onLeaderboard = leaderboard.some((a) => Number(a.uid) === Number(account.uid));
  if (!onLeaderboard) {
    throw new Error(`[integrity] Failed: Account uid=${account.uid} missing from leaderboard`);
  }
  logger.info(`[integrity] Step 4 PASS: Leaderboard indexing verified`);

  logger.info('[integrity] ALL INTEGRITY CHECKS PASSED SUCCESSFULLY!');
  process.exit(0);
}

runIntegrityCheck().catch((err) => {
  logger.error(`[integrity] INTEGRITY CHECK FAILED: ${err.message}`);
  process.exit(1);
});
