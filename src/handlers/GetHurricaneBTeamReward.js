'use strict';
const H = require('./_hurricaneB');

function handler(reqObj, ctx) {
  const account = H.requireHurricaneAccount(ctx);
  if (!account) return {};
  const h = H.ensure(account);
  const loop = H.PROCESS_PER_LOOP_REWARD;
  const availableLoops = Math.floor(Math.max(0, h.team_process - h.claimed_process) / loop);
  if (availableLoops <= 0) return { data: H.emptyExchange() };

  const reward = availableLoops * H.AWARD_NUM;
  account.gems = Math.max(0, H.num(account.gems, 0)) + reward;
  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.gems = account.gems;
  h.claimed_process += availableLoops * loop;
  h.claimed_rewards.push({ process: h.claimed_process, amount: reward, time: H.now() });
  ctx.savePlayer();

  const data = H.emptyExchange();
  data.trans_id = Number(Date.now());
  data.gems_delta = reward;
  data.reason = H.EVENT_REWARD_REASON;
  ctx.logger.info(`[HurricaneB] team reward uid=${account.uid} reward=${reward} gems=${account.gems} claimed_process=${h.claimed_process}`);
  return { data };
}

module.exports = { endpoint: 'GetHurricaneBTeamReward', reqType: 'Empty', resType: 'CSGetHurricaneBTeamRewardRes', handler };
