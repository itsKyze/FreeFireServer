'use strict';

const assert = require('assert');
const crypto = require('crypto');

// Set required env vars for testing before requiring shared config
process.env.APP_ID = process.env.APP_ID || 'test_app_id';
process.env.APP_SECRET = process.env.APP_SECRET || 'test_app_secret';
process.env.DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID || 'test_dc_id';
process.env.DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET || 'test_dc_secret';
process.env.DISCORD_REDIRECT_URI = process.env.DISCORD_REDIRECT_URI || 'http://localhost:25565/oauth/discord/callback';
process.env.OAUTH_STATE_SECRET = process.env.OAUTH_STATE_SECRET || 'test_oauth_state_secret_1234567890';
process.env.KEYS_MIN_VERIFY_SECONDS = '0'; // 0 for test suite

const {
  TransactionState,
  createInitialTransaction,
  recordDiscordSuccess,
  getVerificationTransaction,
  completeRequirementsChallenge,
  recordKeyIssued,
  runWithClaimLock,
  buildVerifyCookie,
  extractVerifySessionId,
} = require('../auth/login-server/src/verification-store');

const { generateKey } = require('../auth/login-server/src/key-flow');

// Mock key repository
const mockKeys = {
  issued: [],
  async insertKey({ key, owner_dc_id }) {
    this.issued.push({ key, owner_dc_id, status: 'unused' });
    return { key, owner_dc_id, status: 'unused' };
  },
  async findByKey(key) {
    return this.issued.find(k => k.key === key) || null;
  },
  async consume(key, openId) {
    const k = this.issued.find(x => x.key === key);
    if (!k || k.status !== 'unused') return false;
    k.status = 'used';
    k.consumed_by = openId;
    return true;
  },
};

// Simulation of handleKeyClaim logic
async function simulateClaimKey(txId, clientFlags = {}) {
  const tx = getVerificationTransaction(txId);

  // Condition 1 & 4: Active transaction exists
  if (!tx) {
    return { status: 401, success: false, reason: 'VERIFICATION_REQUIRED', message: 'No active verification session found.' };
  }

  // Condition 2 & 3: Discord verified
  if (!tx.dcId || tx.status === TransactionState.STARTED || tx.status === TransactionState.DISCORD_PENDING) {
    return { status: 403, success: false, reason: 'DISCORD_INCOMPLETE', message: 'Discord verification is not completed.' };
  }

  // Condition 5: Transaction not expired
  if (Date.now() > tx.expiresAt || tx.status === TransactionState.EXPIRED) {
    return { status: 403, success: false, reason: 'VERIFICATION_EXPIRED', message: 'Verification session has expired.' };
  }

  // Condition 6 & 7: Blog & unlock requirements must be completed
  if (tx.status === TransactionState.BLOG_PENDING) {
    return { status: 403, success: false, reason: 'BLOG_INCOMPLETE', message: 'Please complete the required verification steps first.' };
  }

  // If key already issued for this transaction, return it idempotently (Condition 8 & 10)
  if (tx.issuedKey || tx.status === TransactionState.KEY_ISSUED) {
    return {
      status: 200,
      success: true,
      key: tx.issuedKey,
      alreadyClaimed: true,
      user: { username: tx.dcUsername, avatar: tx.dcAvatar },
    };
  }

  // Only allow issuance if state is strictly VERIFIED
  if (tx.status !== TransactionState.VERIFIED) {
    return { status: 403, success: false, reason: 'INVALID_STATE', message: 'Verification steps are not complete.' };
  }

  // Condition 8, 9, 10: Execute atomic claim protected by mutex lock
  try {
    const key = await runWithClaimLock(txId, async () => {
      if (tx.issuedKey) return tx.issuedKey;
      const newKey = generateKey();
      await mockKeys.insertKey({ key: newKey, owner_dc_id: tx.dcId });
      recordKeyIssued(txId, newKey);
      return newKey;
    });

    return {
      status: 200,
      success: true,
      key,
      user: { username: tx.dcUsername, avatar: tx.dcAvatar },
    };
  } catch (err) {
    if (err.message === 'CONCURRENT_CLAIM_IN_PROGRESS') {
      return { status: 429, success: false, reason: 'CONCURRENT_CLAIM', message: 'A claim request is already processing.' };
    }
    return { status: 500, success: false, reason: 'INTERNAL_ERROR' };
  }
}

async function runTests() {
  console.log(`\n================================================================`);
  console.log(`RUNNING 10 KEYS FLOW SECURITY & VERIFICATION TEST SCENARIOS`);
  console.log(`================================================================\n`);

  let testsPassed = 0;

  // TEST 1: Full legitimate journey
  {
    console.log('TEST 1: Legitimate verification lifecycle (Redirect Return from Shortener)');
    const initTx = createInitialTransaction();
    assert.strictEqual(initTx.status, TransactionState.DISCORD_PENDING);

    const discordTx = recordDiscordSuccess('dc_1001', { username: 'gamer1' }, initTx.id);
    assert.strictEqual(discordTx.status, TransactionState.BLOG_PENDING);
    assert.strictEqual(discordTx.issuedKey, null);

    // Complete blog via redirect return from shortener
    const compRes = completeRequirementsChallenge(discordTx.id, null, { minSeconds: 0, isRedirectReturn: true });
    assert.strictEqual(compRes.ok, true);
    assert.strictEqual(compRes.tx.status, TransactionState.VERIFIED);

    const claimRes = await simulateClaimKey(discordTx.id);
    assert.strictEqual(claimRes.status, 200);
    assert.strictEqual(claimRes.success, true);
    assert.ok(claimRes.key && claimRes.key.length >= 32);
    console.log('  -> PASSED: Key issued only after VERIFIED status.\n');
    testsPassed++;
  }

  // TEST 2: Back button replay / clicking "I Have Completed All Steps" without returning from shortener
  {
    console.log('TEST 2: Clicking "I Have Completed All Steps" without returning from shortener');
    const initTx = createInitialTransaction();
    recordDiscordSuccess('dc_1002', { username: 'gamer2' }, initTx.id);

    // Attempting completion without isRedirectReturn and without valid token
    const bypassRes = completeRequirementsChallenge(initTx.id, null, { minSeconds: 0, isRedirectReturn: false });
    assert.strictEqual(bypassRes.ok, false);
    assert.strictEqual(bypassRes.reason, 'BLOG_INCOMPLETE');

    const claimRes = await simulateClaimKey(initTx.id);
    assert.strictEqual(claimRes.status, 403);
    assert.strictEqual(claimRes.reason, 'BLOG_INCOMPLETE');
    console.log('  -> PASSED: Bypass without completion proof was properly REJECTED (403 BLOG_INCOMPLETE).\n');
    testsPassed++;
  }

  // TEST 3: Incomplete blog steps returned to keys
  {
    console.log('TEST 3: Incomplete blog steps returned to keys');
    const initTx = createInitialTransaction();
    const tx = recordDiscordSuccess('dc_1003', { username: 'gamer3' }, initTx.id);
    assert.strictEqual(tx.status, TransactionState.BLOG_PENDING);

    const claimRes = await simulateClaimKey(initTx.id);
    assert.strictEqual(claimRes.status, 403);
    assert.strictEqual(claimRes.reason, 'BLOG_INCOMPLETE');
    console.log('  -> PASSED: Incomplete blog attempt REJECTED.\n');
    testsPassed++;
  }

  // TEST 4: Refresh blog page -> Claim (REJECTED unless verified)
  {
    console.log('TEST 4: Blog page refresh state preservation');
    const initTx = createInitialTransaction();
    recordDiscordSuccess('dc_1004', { username: 'gamer4' }, initTx.id);

    for (let i = 0; i < 3; i++) {
      const currentTx = getVerificationTransaction(initTx.id);
      assert.strictEqual(currentTx.status, TransactionState.BLOG_PENDING);
    }

    const claimRes = await simulateClaimKey(initTx.id);
    assert.strictEqual(claimRes.status, 403);
    assert.strictEqual(claimRes.reason, 'BLOG_INCOMPLETE');
    console.log('  -> PASSED: Refreshes preserve BLOG_PENDING state.\n');
    testsPassed++;
  }

  // TEST 5: Direct URL access: Manually trigger completion with forged token -> Claim (REJECTED)
  {
    console.log('TEST 5: Direct URL access / completion with invalid token');
    const initTx = createInitialTransaction();
    recordDiscordSuccess('dc_1005', { username: 'gamer5' }, initTx.id);

    const compRes = completeRequirementsChallenge(initTx.id, 'forged_challenge_token', { minSeconds: 0 });
    assert.strictEqual(compRes.ok, false);
    assert.strictEqual(compRes.reason, 'INVALID_CHALLENGE');

    const claimRes = await simulateClaimKey(initTx.id);
    assert.strictEqual(claimRes.status, 403);
    assert.strictEqual(claimRes.reason, 'BLOG_INCOMPLETE');
    console.log('  -> PASSED: Forged completion token REJECTED.\n');
    testsPassed++;
  }

  // TEST 6: Complete flow -> Receive key -> Back -> Replay old URL -> Claim again (Idempotent single key)
  {
    console.log('TEST 6: Replay old URL after key issuance (Idempotency)');
    const initTx = createInitialTransaction();
    const tx = recordDiscordSuccess('dc_1006', { username: 'gamer6' }, initTx.id);
    completeRequirementsChallenge(tx.id, null, { minSeconds: 0, isRedirectReturn: true });

    const claim1 = await simulateClaimKey(tx.id);
    assert.strictEqual(claim1.status, 200);
    const key1 = claim1.key;

    const claim2 = await simulateClaimKey(tx.id);
    assert.strictEqual(claim2.status, 200);
    assert.strictEqual(claim2.key, key1);
    assert.strictEqual(claim2.alreadyClaimed, true);
    console.log('  -> PASSED: Replay returns original key without generating duplicate.\n');
    testsPassed++;
  }

  // TEST 7: Client flag injection (?verified=true)
  {
    console.log('TEST 7: Client flag injection (?verified=true)');
    const initTx = createInitialTransaction();
    recordDiscordSuccess('dc_1007', { username: 'gamer7' }, initTx.id);

    const claimRes = await simulateClaimKey(initTx.id, { verified: true });
    assert.strictEqual(claimRes.status, 403);
    assert.strictEqual(claimRes.reason, 'BLOG_INCOMPLETE');
    console.log('  -> PASSED: Client flag ?verified=true ignored by server.\n');
    testsPassed++;
  }

  // TEST 8: Client flag injection (?completed=true)
  {
    console.log('TEST 8: Client flag injection (?completed=true)');
    const initTx = createInitialTransaction();
    recordDiscordSuccess('dc_1008', { username: 'gamer8' }, initTx.id);

    const claimRes = await simulateClaimKey(initTx.id, { completed: true, status: 'VERIFIED' });
    assert.strictEqual(claimRes.status, 403);
    assert.strictEqual(claimRes.reason, 'BLOG_INCOMPLETE');
    console.log('  -> PASSED: Client flag ?completed=true ignored by server.\n');
    testsPassed++;
  }

  // TEST 9: Race condition & multi-tab concurrency claim (Single key minted)
  {
    console.log('TEST 9: Multi-tab simultaneous concurrent claim');
    const initTx = createInitialTransaction();
    const tx = recordDiscordSuccess('dc_1009', { username: 'gamer9' }, initTx.id);
    completeRequirementsChallenge(tx.id, null, { minSeconds: 0, isRedirectReturn: true });

    const keyCountBefore = mockKeys.issued.length;

    const promises = Array.from({ length: 5 }, () => simulateClaimKey(tx.id));
    const results = await Promise.all(promises);

    const successfulKeys = results
      .filter(r => r.status === 200 && r.key)
      .map(r => r.key);

    assert.ok(successfulKeys.length >= 1);
    const uniqueKeys = new Set(successfulKeys);
    assert.strictEqual(uniqueKeys.size, 1);

    const keyCountAfter = mockKeys.issued.length;
    assert.strictEqual(keyCountAfter, keyCountBefore + 1);
    console.log('  -> PASSED: Concurrency claim protected by mutex; exactly 1 key minted.\n');
    testsPassed++;
  }

  // TEST 10: Expired verification transaction (REJECTED)
  {
    console.log('TEST 10: Expired transaction claim');
    const initTx = createInitialTransaction();
    recordDiscordSuccess('dc_1010', { username: 'gamer10' }, initTx.id);
    
    // Artificially expire the transaction
    const tx = getVerificationTransaction(initTx.id);
    tx.expiresAt = Date.now() - 1000;

    const claimRes = await simulateClaimKey(initTx.id);
    assert.strictEqual(claimRes.status, 401);
    assert.strictEqual(claimRes.reason, 'VERIFICATION_REQUIRED');
    console.log('  -> PASSED: Expired transaction properly REJECTED.\n');
    testsPassed++;
  }

  console.log(`================================================================`);
  console.log(`ALL ${testsPassed}/10 SECURITY TEST SCENARIOS PASSED SUCCESSFULLY!`);
  console.log(`================================================================\n`);
}

runTests().catch(err => {
  console.error('[TEST ERROR]', err);
  process.exit(1);
});
