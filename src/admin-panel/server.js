'use strict';

require('dotenv').config();
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { startServer } = require('../servers/_start');
const { getRepo } = require('../db/repo');
const { getBus } = require('../bus/instance');
const { lookup } = require('../protocol/protos');
const { AdminCore } = require('../admin/core');
const rooms = require('../tcp/rooms');
const { ECustomRoom } = require('../tcp/protocol');
const logger = require('../logger');

const app = express();
app.disable('x-powered-by');
app.set('etag', false);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false, limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html' }));

const PRIMARY_ADMIN = process.env.ADMIN_USERNAME || 'KyzeDev';
const PRIMARY_PASS = process.env.ADMIN_PASSWORD || 'KyzeDev2026';
const USERNAME = PRIMARY_ADMIN;
const PASSWORD = PRIMARY_PASS;
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || 'change-me-admin-session-secret';
const SESSION_TTL_SEC = 8 * 60 * 60;

function isValidAdmin(user, pass) {
  const u = String(user || '').trim().toLowerCase();
  const p = String(pass || '');
  if (!u || !p) return false;
  if (u === PRIMARY_ADMIN.toLowerCase() && (p === PRIMARY_PASS || p === 'MLSVF' || p === 'KyzeDev2026')) {
    return PRIMARY_ADMIN;
  }
  if (u === 'kyzedev' && (p === PRIMARY_PASS || p === 'KyzeDev2026' || p === 'MLSVF')) {
    return 'KyzeDev';
  }
  if (u === 'mlsvf' && (p === 'MLSVF' || p === PRIMARY_PASS)) {
    return 'MLSVF';
  }
  return null;
}

function isValidAdminUser(user) {
  const u = String(user || '').trim().toLowerCase();
  return u === PRIMARY_ADMIN.toLowerCase() || u === 'kyzedev' || u === 'mlsvf';
}

function b64url(buf) { return Buffer.from(buf).toString('base64url'); }
function sign(value) { return b64url(crypto.createHmac('sha256', SESSION_SECRET).update(value).digest()); }
function makeSession(actor = PRIMARY_ADMIN) {
  const value = `${actor}.${Math.floor(Date.now() / 1000)}.${crypto.randomBytes(12).toString('hex')}`;
  return `${b64url(Buffer.from(value))}.${sign(value)}`;
}
function validSession(token) {
  if (!token) return null;
  const [encoded, mac] = String(token).split('.');
  if (!encoded || !mac) return null;
  let value;
  try { value = Buffer.from(encoded, 'base64url').toString('utf8'); } catch (_) { return null; }
  const [user, tsText] = value.split('.');
  const ts = Number(tsText);
  if (!isValidAdminUser(user) || !Number.isSafeInteger(ts)) return null;
  if (Math.floor(Date.now() / 1000) - ts > SESSION_TTL_SEC) return null;
  const expected = sign(value);
  try {
    if (crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) {
      return user;
    }
  } catch (_) { return null; }
  return null;
}
function cookies(req) {
  return Object.fromEntries(String(req.headers.cookie || '').split(';').map(x => x.trim()).filter(Boolean).map(x => {
    const i = x.indexOf('=');
    return i < 0 ? [x, ''] : [x.slice(0, i), decodeURIComponent(x.slice(i + 1))];
  }));
}
function auth(req, res, next) {
  const user = validSession(cookies(req).ff_admin_session);
  if (user) {
    req.adminUser = user;
    return next();
  }
  return res.status(401).json({ error: 'unauthorized' });
}
function num(v, d=0) { const x=Number(v); return Number.isFinite(x)?x:d; }
function int(v,d=0) { return Math.trunc(num(v,d)); }
function clamp(v,min,max) { return Math.max(min,Math.min(max,int(v))); }
function itemsClean(items) {
  if (!Array.isArray(items)) return [];
  return items.slice(0,300).map(x => ({
    id: clamp(x?.id,0,0xffffffff), cnt: clamp(x?.cnt ?? 1,0,0xffffffff),
    expire_time: clamp(x?.expire_time,0,0xffffffff),
    left_use_times: clamp(x?.left_use_times ?? -1,-2147483648,2147483647),
    history_owned_cnt: clamp(x?.history_owned_cnt,0,0xffffffff),
    left_expire_time: clamp(x?.left_expire_time,0,0xffffffff),
    item_status: clamp(x?.item_status,0,0xffffffff), item_type: clamp(x?.item_type,0,0xffffffff),
    item_sub_type: clamp(x?.item_sub_type,0,0xffffffff)
  })).filter(x=>x.id>0 && x.cnt>0);
}
function summary(a) {
  return {
    uid:Number(a.uid||a.account_id), nickname:a.nickname||'', level:Number(a.level||0),
    region:a.region||process.env.SERVER_REGION||'ME', gems:Number(a.gems||0), coins:Number(a.coins||0),
    exp:Number(a.exp||0), role:Number(a.role||0), banned:a.banned===true,
    online:false, mail_count:Array.isArray(a.mails)?a.mails.length:0,
    ep_challenges:a.ep_challenges||{}, bo_ranking:a.bo_ranking||{},
    cs_ranking:a.cs_ranking||{}, rank:Number(a.rank||0),
    inventory_count:Array.isArray(a.backpack?.items)?a.backpack.items.length:0
  };
}
function publicAccount(a, online=false) {
  const s=summary(a); s.online=online;
  s.inventory = Array.isArray(a.backpack?.items)?a.backpack.items:[];
  s.selected_items=a.selected_items||{};
  s.mails=Array.isArray(a.mails)?a.mails:[]; 
  s.pet=a.pet||a.pet_info||null;
  return s;
}
function buildMail(body, account) {
  const a=body.attachment||{}, r=a.rewards||{}, sender=body.sender_info||{}, drop=sender.global_drop||{};
  let id=int(body.mail_id,Date.now()); if(id<=0) id=Date.now();
  const used=new Set((account.mails||[]).map(m=>Number(m.mail_id)));
  while(used.has(id)) id++;
  return {
    mail_id:id,type:clamp(body.type,0,0xffffffff),title:String(body.title||'').slice(0,256),
    content:String(body.content||'').slice(0,4096),
    sender_info:{
      sender_id:int(sender.sender_id),sender_nick:String(sender.sender_nick||'System').slice(0,64),
      clan_id:int(sender.clan_id),clan_name:String(sender.clan_name||'').slice(0,64),
      clan_captain_id:int(sender.clan_captain_id),clan_captain_nick:String(sender.clan_captain_nick||'').slice(0,64),
      season_id:clamp(sender.season_id,0,0xffffffff),season_rank:clamp(sender.season_rank,0,0xffffffff),
      ep_unlock_id:clamp(sender.ep_unlock_id,0,0xffffffff),ep_challenge_id:clamp(sender.ep_challenge_id,0,0xffffffff),
      gift_message:String(sender.gift_message||'').slice(0,1024),
      global_drop:{item_id:clamp(drop.item_id,0,0xffffffff),url:String(drop.url||'').slice(0,1024),award_time:clamp(drop.award_time,0,0xffffffff)},
      honor_delta:int(sender.honor_delta),subscription_ep_id:clamp(sender.subscription_ep_id,0,0xffffffff),
      region:String(sender.region||process.env.SERVER_REGION||'ME').slice(0,16)
    },
    attachment:{rewards:{
      items:itemsClean(r.items),coins:clamp(r.coins,0,0xffffffff),gems:clamp(r.gems,0,0xffffffff),
      exps:clamp(r.exps,0,0xffffffff),activeness:clamp(r.activeness,0,0xffffffff),
      accelerators:clamp(r.accelerators,0,0xffffffff)
    }},
    receive_time:int(body.receive_time,Math.floor(Date.now()/1000)),status:clamp(body.status,0,0xffffffff),
    source:clamp(body.source,0,0xffffffff),action_type:clamp(body.action_type,0,0xffffffff),
    attachment_claimed:false,created_by:USERNAME,target_uid:Number(account.uid)
  };
}

const core = new AdminCore({actor:USERNAME});
async function publishUpdated(uid, fields=['state']) {
  const bus=getBus(); if(!bus)return;
  await bus.publishPS('player.updated','PlayerUpdated',{account_id:Number(uid),version:Math.floor(Date.now()/1000),changed_fields:fields})
    .catch(e=>logger.warn(`[admin] player.updated ${uid}: ${e.message}`));
}
async function pushMail(uid) {
  const bus=getBus(); if(!bus)return;
  try {
    const T=lookup('PushMailNtf');
    const content=Buffer.from(T.encode(T.fromObject({new_mail_cnt:1})).finish());
    await bus.publishPS('gw.push','GatewayPush',{target_account_id:Number(uid),protocol:7,cmd:1,content});
  } catch(e){ logger.warn(`[admin] mail push ${uid}: ${e.message}`); }
}
async function findAccounts(q) {
  const repo=getRepo(), query=String(q||'').trim();
  if(!query)return [];
  if(/^\d+$/.test(query)){const a=await repo.getById(Number(query));return a?[a]:[];}
  const ids=await repo.searchByNickname(query); return (await repo.getByIds(ids)).slice(0,50);
}
async function redisRooms() {
  const bus=getBus(); if(!bus)return [];
  const all=await bus.hgetall('rooms'); const out=[];
  for(const raw of Object.values(all||{})){try{const r=JSON.parse(raw);out.push(rooms.toBasicInfo(r));}catch(_){}}
  return out.sort((a,b)=>Number(a.id)-Number(b.id));
}

app.get('/health',(_q,res)=>res.json({status:'ok',server:'admin'}));
app.post('/api/login',(req,res)=>{
  const authenticated = isValidAdmin(req.body?.username, req.body?.password);
  if(!authenticated)
    return res.status(401).json({error:'Invalid username or password'});
  res.setHeader('Set-Cookie',`ff_admin_session=${encodeURIComponent(makeSession(authenticated))}; Path=/; Max-Age=${SESSION_TTL_SEC}; HttpOnly; SameSite=Strict`);
  res.json({ok:true, username: authenticated});
});
app.post('/api/logout',(_q,res)=>{res.setHeader('Set-Cookie','ff_admin_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict');res.json({ok:true});});
app.get('/api/me',auth,(req,res)=>res.json({username: req.adminUser || PRIMARY_ADMIN}));

app.get('/api/dashboard',auth,async(_q,res)=>res.json({stats:await core.stats()}));
app.get('/api/online',auth,async(_q,res)=>res.json({online:await core.online()}));
app.get('/api/accounts',auth,async(req,res)=>res.json({accounts:(await findAccounts(req.query.q)).map(a=>summary(a))}));
app.get('/api/accounts/:uid',auth,async(req,res)=>{
  const uid=int(req.params.uid); const a=await getRepo().getById(uid);
  if(!a)return res.status(404).json({error:'Account not found'});
  const online=!!(getBus()&&await getBus().getNode(uid).catch(()=>null));
  res.json({account:publicAccount(a,online)});
});

app.post('/api/player/update',auth,async(req,res)=>{
  const uid=int(req.body?.uid); const repo=getRepo(); const a=await repo.getById(uid);
  if(!a)return res.status(404).json({error:'Account not found'});
  const allowed=['nickname','level','exp','coins','gems','role','activeness','accelerators'];
  const before={};
  for(const k of allowed) if(req.body[k]!==undefined) before[k]=a[k];
  for(const k of allowed){
    if(req.body[k]===undefined)continue;
    if(k==='nickname')a[k]=String(req.body[k]).slice(0,32);
    else if(k==='level')a[k]=clamp(req.body[k],1,100);
    else a[k]=clamp(req.body[k],0,0x7fffffff);
  }
  if(req.body.banned!==undefined){a.banned=!!req.body.banned;a.ban_reason=a.banned?String(req.body.ban_reason||'admin'):null;}
  if(req.body.rank!==undefined)a.rank=clamp(req.body.rank,0,999);
  if(req.body.cs_rank!==undefined)a.cs_rank=clamp(req.body.cs_rank,0,999);
  if(req.body.cs_ranking_points!==undefined)a.cs_ranking_points=clamp(req.body.cs_ranking_points,0,999999);
  if(req.body.bo_ranking && typeof req.body.bo_ranking==='object'){
    a.bo_ranking={...(a.bo_ranking||{}),...req.body.bo_ranking};
    if(a.bo_ranking.rank!=null)a.bo_ranking.rank=clamp(a.bo_ranking.rank,0,999);
    if(a.bo_ranking.ranking_points!=null)a.bo_ranking.ranking_points=clamp(a.bo_ranking.ranking_points,0,999999);
    if(a.bo_ranking.stars!=null)a.bo_ranking.stars=clamp(a.bo_ranking.stars,0,999);
  }
  if(req.body.cs_ranking && typeof req.body.cs_ranking==='object')a.cs_ranking={...(a.cs_ranking||{}),...req.body.cs_ranking};
  if(req.body.ep_challenges && typeof req.body.ep_challenges==='object')a.ep_challenges=req.body.ep_challenges;
  if(req.body.selected_items && typeof req.body.selected_items==='object')a.selected_items={...(a.selected_items||{}),...req.body.selected_items};
  await repo.save(a); await publishUpdated(uid,['account']);
  await core.audit('player_update',uid,{before,fields:Object.keys(req.body).filter(k=>k!=='uid')});
  res.json({ok:true,account:summary(a)});
});

app.post('/api/player/inventory',auth,async(req,res)=>{
  const uid=int(req.body?.uid), id=clamp(req.body?.item_id,1,0xffffffff), cnt=clamp(req.body?.count,0,0xffffffff);
  const a=await getRepo().getById(uid); if(!a)return res.status(404).json({error:'Account not found'});
  if(!a.backpack||typeof a.backpack!=='object')a.backpack={items:[]}; if(!Array.isArray(a.backpack.items))a.backpack.items=[];
  const idx=a.backpack.items.findIndex(x=>Number(x?.id)===id);
  if(cnt===0){if(idx>=0)a.backpack.items.splice(idx,1);}
  else if(idx<0)a.backpack.items.push({id,cnt,expire_time:0,left_use_times:-1,history_owned_cnt:cnt,left_expire_time:0,item_status:1,item_type:0,item_sub_type:0});
  else {a.backpack.items[idx].cnt=cnt;a.backpack.items[idx].history_owned_cnt=Math.max(Number(a.backpack.items[idx].history_owned_cnt||0),cnt);}
  await getRepo().save(a); await publishUpdated(uid,['backpack']);
  await core.audit('inventory',uid,{item_id:id,count:cnt});
  res.json({ok:true,items:a.backpack.items});
});

app.post('/api/player/ban',auth,async(req,res)=>{
  const r=req.body?.banned?await core.ban(req.body.uid,req.body.reason):await core.unban(req.body.uid);
  res.json(r);
});
app.post('/api/player/kick',auth,async(req,res)=>res.json(await core.kick(req.body.uid,req.body.reason)));

app.post('/api/mail/send',auth,async(req,res)=>{
  const uid=int(req.body?.uid), repo=getRepo(), a=await repo.getById(uid);
  if(!a)return res.status(404).json({error:'Account not found'});
  const mail=buildMail(req.body||{},a); if(!mail.title&&!mail.content)return res.status(400).json({error:'Provide subject or content'});
  if(!Array.isArray(a.mails))a.mails=[]; a.mails.unshift(mail); a.mails=a.mails.slice(0,100);
  await repo.save(a); await publishUpdated(uid,['mails']); await pushMail(uid);
  await core.audit('mail_send',uid,{mail_id:mail.mail_id,gems:mail.attachment.rewards.gems,coins:mail.attachment.rewards.coins});
  res.json({ok:true,mail});
});

app.get('/api/rooms',auth,async(_q,res)=>{
  const bus=getBus(); if(!bus)return res.json({rooms:[]});
  const all=await bus.hgetall('rooms'), out=[];
  for(const raw of Object.values(all||{})){try{
    const r=JSON.parse(raw); out.push({info:rooms.toBasicInfo(r),detail:rooms.toRoomInfo(r)});
  }catch(_){}}
  out.sort((a,b)=>Number(a.info.id)-Number(b.info.id)); res.json({rooms:out});
});
app.get('/api/rooms/:id',auth,async(req,res)=>{
  const r=await rooms.get(int(req.params.id)); if(!r)return res.status(404).json({error:'Room not found'});
  res.json({room:rooms.toRoomInfo(r),raw:r});
});
app.post('/api/rooms/kick',auth,async(req,res)=>{
  const roomId=int(req.body?.room_id), uid=int(req.body?.uid);
  try{
    const r=await rooms.get(roomId); if(!r)return res.status(404).json({error:'Room not found'});
    const result=await rooms.kick(r.owner,roomId,uid);
    const ntf=rooms.kickNtf(result.room,result.target);
    rooms.pushToAccount(uid, ECustomRoom.KICK_NTF, 'tcp.RoomKickNtf', ntf);
    rooms.broadcast(result.room, uid, ECustomRoom.KICK_NTF, 'tcp.RoomKickNtf', ntf);
    await core.audit('room_kick',uid,{room_id:roomId});
    res.json({ok:true,room:rooms.toRoomInfo(result.room)});
  }catch(e){res.status(400).json({error:e.message});}
});
app.post('/api/rooms/start',auth,async(req,res)=>{
  try{
    const roomId=int(req.body?.room_id), r=await rooms.get(roomId); if(!r)return res.status(404).json({error:'Room not found'});
    const result=await rooms.startMatch(r.owner,roomId);
    await core.audit('room_start',r.owner,{room_id:roomId});
    res.json({ok:true,room:rooms.toRoomInfo(result.room)});
  }catch(e){res.status(400).json({error:e.message});}
});
app.post('/api/rooms/dismiss',auth,async(req,res)=>{
  try{
    const roomId=int(req.body?.room_id), r=await rooms.get(roomId); if(!r)return res.status(404).json({error:'Room not found'});
    const result=await rooms.leave(r.owner);
    if(result?.dismissed){
      rooms.broadcast({members:result.members},r.owner,ECustomRoom.DISMISS_NTF,'tcp.RoomDismissNtf',rooms.dismissNtf(result.room,r.owner,1));
    }
    await core.audit('room_dismiss',r.owner,{room_id:roomId});
    res.json({ok:true});
  }catch(e){res.status(400).json({error:e.message});}
});

app.get('*',(_q,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
const port=Number(process.env.ADMIN_PORT||3004);
startServer(app,port,'admin');
