'use strict';

const { requireAccount } = require('./_shared');
const { getBus } = require('../bus/instance');
const { lookup } = require('../protocol/protos');
const { EProtocol } = require('../tcp/protocol');

function claimRewards(account, mail) {
  if (!mail || mail.attachment_claimed) return { items: [], coins: 0, gems: 0, exps: 0, activeness: 0, accelerators: 0 };
  const r = mail.attachment && mail.attachment.rewards;
  if (!r) { mail.attachment_claimed = true; return { items: [], coins: 0, gems: 0, exps: 0, activeness: 0, accelerators: 0 }; }

  const coins = Math.max(0, Number(r.coins || 0));
  const gems = Math.max(0, Number(r.gems || 0));
  const exps = Math.max(0, Number(r.exps || 0));
  const activeness = Math.max(0, Number(r.activeness || 0));
  const accelerators = Math.max(0, Number(r.accelerators || 0));

  account.coins = Math.max(0, Number(account.coins || 0)) + coins;
  account.gems = Math.max(0, Number(account.gems || 0)) + gems;
  account.exp = Math.max(0, Number(account.exp || 0)) + exps;
  account.activeness = Math.max(0, Number(account.activeness || 0)) + activeness;
  account.accelerators = Math.max(0, Number(account.accelerators || 0)) + accelerators;
  if (!account.wallet || typeof account.wallet !== 'object') account.wallet = {};
  account.wallet.coins = account.coins;
  account.wallet.gems = account.gems;

  const items = [];
  if (!account.backpack || typeof account.backpack !== 'object') account.backpack = { items: [] };
  if (!Array.isArray(account.backpack.items)) account.backpack.items = [];
  for (const reward of Array.isArray(r.items) ? r.items : []) {
    const id = Number(reward && reward.id || 0);
    const cnt = Math.max(0, Number(reward && reward.cnt || 0));
    if (!id || !cnt) continue;
    let owned = account.backpack.items.find(x => Number(x && x.id) === id);
    if (!owned) {
      owned = {
        id, cnt: 0, expire_time: Number(reward.expire_time || 0),
        left_use_times: Number(reward.left_use_times == null ? -1 : reward.left_use_times),
        history_owned_cnt: 0, left_expire_time: Number(reward.left_expire_time || 0),
        item_status: Number(reward.item_status || 1), item_type: Number(reward.item_type || 0),
        item_sub_type: Number(reward.item_sub_type || 0)
      };
      account.backpack.items.push(owned);
    }
    owned.cnt = Math.max(0, Number(owned.cnt || 0)) + cnt;
    owned.history_owned_cnt = Math.max(0, Number(owned.history_owned_cnt || 0)) + cnt;
    items.push({ ...reward, id, cnt });
  }

  mail.attachment_claimed = true;
  return { items, coins, gems, exps, activeness, accelerators };
}

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const mailIds = Array.isArray(reqObj.mail_ids) ? reqObj.mail_ids.map(Number) : [];
  const status = reqObj.status != null ? Number(reqObj.status) : 1;
  const idSet = new Set(mailIds.filter(Number.isFinite));
  const mails = Array.isArray(account.mails) ? account.mails : [];
  const rewards = { items: [], coins: 0, gems: 0, exps: 0, activeness: 0, accelerators: 0 };
  let changed = false;

  for (const mail of mails) {
    if (!idSet.has(Number(mail.mail_id))) continue;
    if (!mail.attachment_claimed && mail.attachment && mail.attachment.rewards) {
      const got = claimRewards(account, mail);
      rewards.items.push(...got.items);
      rewards.coins += got.coins;
      rewards.gems += got.gems;
      rewards.exps += got.exps;
      rewards.activeness += got.activeness;
      rewards.accelerators += got.accelerators;
      changed = true;
    }
    if (Number(mail.status || 0) !== status) {
      mail.status = status;
      changed = true;
    }
  }

  if (changed) {
    ctx.savePlayer();
    try {
      const bus = getBus();
      const T = lookup('tcp.InventoryWalletUpdateNtf');
      if (bus && T) {
        const content = Buffer.from(T.encode(T.fromObject({
          coins: Number(account.coins || 0),
          gems: Number(account.gems || 0)
        })).finish());
        await bus.publishPS('gw.push', 'GatewayPush', {
          target_account_id: Number(account.uid),
          protocol: EProtocol.INVENTORY,
          cmd: 2,
          content
        });
      }
      await bus?.publishPS?.('player.updated', 'PlayerUpdated', {
        account_id: Number(account.uid), version: Math.floor(Date.now() / 1000), changed_fields: ['mails','wallet','backpack']
      });
    } catch (e) {
      ctx.logger.warn(`[ReadMail] realtime reward push failed: ${e.message}`);
    }
  }
  ctx.logger.info(`[ReadMail] uid=${account.uid} ids=${mailIds.length} status=${status} rewards=${JSON.stringify(rewards)}`);
  return { rewards, exchangedAwards: [] };
}

module.exports = {
  endpoint: 'ReadMail',
  reqType: 'CSReadMailReq',
  resType: 'CSReadMailRes',
  handler
};
