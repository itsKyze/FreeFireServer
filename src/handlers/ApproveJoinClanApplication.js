'use strict';
const {requireAccount}=require('./_shared');const {getRepo}=require('../db/repo');
async function handler(req,ctx){const a=requireAccount(ctx);if(!a)return{};const cid=Number(req&&req.clan_id||a.clan_id||0),uid=Number(req&&req.applicant_id||0);if(!cid||!uid)return{};try{const c=await getRepo().getClanById(cid);if(!c||Number(c.owner_id)!==Number(a.uid))return{};await getRepo().addClanMember(cid,uid,0);await getRepo().removeClanApplication(cid,uid)}catch(e){ctx.logger.warn(`[ApproveJoinClanApplication] ${e.message}`)}return{};}
module.exports={endpoint:'ApproveJoinClanApplication',reqType:'CSProcessJoinClanReq',resType:'Empty',handler};
