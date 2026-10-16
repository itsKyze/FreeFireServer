'use strict';
const { requireAccount, normalizePets, petListResponse } = require('./_pet');
function handler(reqObj, ctx) { const a=requireAccount(ctx); if(!a)return {actions:[]}; const st=normalizePets(a); if(st.changed&&ctx.savePlayer)ctx.savePlayer(); return {actions:petListResponse(a).actions}; }
module.exports={endpoint:'GetPetActions',reqType:'Empty',resType:'CSGetPetListRes',handler};
