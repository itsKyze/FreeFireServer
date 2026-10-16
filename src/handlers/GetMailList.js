'use strict';

const { requireAccount } = require('./_shared');

function mapItem(x) {
  if (!x) return {};
  return {
    id: Number(x.id || 0),
    cnt: Number(x.cnt || 0),
    expire_time: Number(x.expire_time || 0),
    left_use_times: Number(x.left_use_times == null ? -1 : x.left_use_times),
    history_owned_cnt: Number(x.history_owned_cnt || 0),
    left_expire_time: Number(x.left_expire_time || 0),
    item_status: Number(x.item_status || 0),
    item_type: Number(x.item_type || 0),
    item_sub_type: Number(x.item_sub_type || 0),
    installment_status: Number(x.installment_status || 0),
    installment_term: Number(x.installment_term || 0),
    installment_create_time: Number(x.installment_create_time || 0),
    installment_next_pay_time: Number(x.installment_next_pay_time || 0)
  };
}

function mapMail(m) {
  const s = m.sender_info || {};
  const g = s.global_drop || {};
  const r = (m.attachment && m.attachment.rewards) || {};
  return {
    mail_id: Number(m.mail_id || 0),
    type: Number(m.type || 0),
    title: m.title || '',
    content: m.content || '',
    sender_info: {
      sender_id: Number(s.sender_id || 0),
      sender_nick: s.sender_nick || '',
      clan_id: Number(s.clan_id || 0),
      clan_name: s.clan_name || '',
      clan_captain_id: Number(s.clan_captain_id || 0),
      clan_captain_nick: s.clan_captain_nick || '',
      season_id: Number(s.season_id || 0),
      season_rank: Number(s.season_rank || 0),
      ep_unlock_id: Number(s.ep_unlock_id || 0),
      ep_challenge_id: Number(s.ep_challenge_id || 0),
      gift_message: s.gift_message || '',
      global_drop: { item_id: Number(g.item_id || 0), url: g.url || '', award_time: Number(g.award_time || 0) },
      honor_delta: Number(s.honor_delta || 0),
      subscription_ep_id: Number(s.subscription_ep_id || 0),
      championship_team_id: Number(s.championship_team_id || 0),
      championship_team_name: s.championship_team_name || '',
      championship_type: Number(s.championship_type || 0),
      championship_id: Number(s.championship_id || 0),
      championship_trial_pos: Number(s.championship_trial_pos || 0),
      region: s.region || '',
      championship_name: s.championship_name || '',
      limitedevent_leaderboard_type: Number(s.limitedevent_leaderboard_type || 0),
      limitedevent_rank: Number(s.limitedevent_rank || 0),
      rank_master_level: Number(s.rank_master_level || 0),
      recharge_time: Number(s.recharge_time || 0),
      recharge_points: Number(s.recharge_points || 0)
    },
    attachment: {
      rewards: {
        items: Array.isArray(r.items) ? r.items.map(mapItem) : [],
        coins: Number(r.coins || 0),
        gems: Number(r.gems || 0),
        exps: Number(r.exps || 0),
        activeness: Number(r.activeness || 0),
        accelerators: Number(r.accelerators || 0)
      }
    },
    receive_time: Number(m.receive_time || 0),
    status: Number(m.status || 0),
    source: Number(m.source || 0),
    action_type: Number(m.action_type || 0)
  };
}

function handleGetMailList(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};
  return { mails: (account.mails || []).map(mapMail) };
}

module.exports = {
  endpoint: 'GetMailList',
  reqType: 'CSGetMailListReq',
  resType: 'CSGetMailListRes',
  handler: handleGetMailList
};
