'use strict';
const {requireAccount}=require('./_shared');const {getRepo}=require('../db/repo');
async function handler(req,ctx){const a=requireAccount(ctx);if(!a)return{};const id=Number(req&&req.clan_id||0);if(!id||Number(a.clan_id)!==id){ctx.ret=2;return{}}try{const clan=await getRepo().getClanById(id);if(!clan||Number(clan.owner_id)!==Number(a.uid)){ctx.ret=2;return{}};await getRepo().deleteClan(id)}catch(e){ctx.logger.warn(`[DismissClan] ${e.message}`)}a.clan_id=0;a.member_type=0;a.clan=null;a.clan_name='';ctx.savePlayer();return{};}
module.exports={endpoint:'DismissClan',reqType:'CSClanIDReq',resType:'Empty',handler};
