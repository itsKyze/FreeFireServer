'use strict';
const { requireAccount } = require('./_shared');

function num(v, d = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

function handler(reqObj, ctx) {
  const a = requireAccount(ctx);
  const stored = a && Array.isArray(a.broadcast_messages) ? a.broadcast_messages :
    (a && a.state && Array.isArray(a.state.broadcast_messages) ? a.state.broadcast_messages : []);
  const now = Date.now();
  const messages = stored.length ? stored : [
    { nickname:'System', navigation_type:0, source:'Добро пожаловать во Free Fire Private', item_id:0, time_stamp:now, source_id:1, left_expire_time:86400 }
  ];
  return {
    broadcast_messages: messages.slice(-20).map((m,i)=>({
      nickname:String(m.nickname || 'System'), navigation_type:num(m.navigation_type), source:String(m.source || ''),
      item_id:num(m.item_id), time_stamp:num(m.time_stamp, now-i*1000), source_id:num(m.source_id,i+1),
      left_expire_time:num(m.left_expire_time,86400)
    })),
    silence_show_switch:false
  };
}
module.exports={endpoint:'GetBroadcastList',reqType:'Empty',resType:'CSGetBroadcastListRes',handler};
