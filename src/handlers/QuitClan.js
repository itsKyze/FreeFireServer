'use strict';
const { requireAccount }=require('./_shared'); const {getRepo}=require('../db/repo');
async function handler(req,ctx){const a=requireAccount(ctx);if(!a)return{};const id=Number(a.clan_id||a.clan?.id||0);if(id){try{await getRepo().removeClanMember(id,a.uid)}catch(e){ctx.logger.warn(`[QuitClan] ${e.message}`)}}a.clan_id=0;a.member_type=0;a.clan=null;a.clan_name='';ctx.savePlayer();return{};}
module.exports={endpoint:'QuitClan',reqType:'CSQuitClanReq',resType:'Empty',handler};
