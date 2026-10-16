'use strict';
const {requireAccount}=require('./_shared');const {getRepo}=require('../db/repo');
async function handler(req,ctx){const a=requireAccount(ctx);if(!a)return{};const cid=Number(req&&req.clan_id||a.clan_id||0),uid=Number(req&&req.applicant_id||0);if(!cid||!uid)return{};try{await getRepo().removeClanApplication(cid,uid)}catch(e){ctx.logger.warn(`[DeclineJoinClanApplication] ${e.message}`)}return{};}
module.exports={endpoint:'DeclineJoinClanApplication',reqType:'CSProcessJoinClanReq',resType:'Empty',handler};
