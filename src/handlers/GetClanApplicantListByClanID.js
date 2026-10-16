'use strict';
const {requireAccount,accountToBasic}=require('./_shared');const {getRepo}=require('../db/repo');
async function handler(req,ctx){const a=requireAccount(ctx);if(!a)return{};const cid=Number(req&&req.clan_id||a.clan_id||0);if(!cid)return{infos:[]};try{const rows=await getRepo().getClanApplications(cid);return{infos:rows.map(r=>({...accountToBasic({...r.state,uid:Number(r.account_id),nickname:r.nickname,region:r.region,level:r.level}),account_id:Number(r.account_id)}))}}catch(e){ctx.logger.warn(`[GetClanApplicantListByClanID] ${e.message}`);return{infos:[]}}}
module.exports={endpoint:'GetClanApplicantListByClanID',reqType:'CSClanIDReq',resType:'AccountInfoBasicBundleRes',handler};
