'use strict';
const { requireAccount } = require('./_shared');
function handler(req,ctx){const a=requireAccount(ctx);if(!a)return{};const ids=Array.isArray(req&&req.weapon_ids)?req.weapon_ids.map(Number).filter(x=>Number.isSafeInteger(x)&&x>=0):[];a.weapon_rack={weapon_ids:[...new Set(ids)].slice(0,32)};ctx.savePlayer();ctx.logger.info(`[SetWeaponRack] uid=${a.uid} weapons=${a.weapon_rack.weapon_ids.join(',')}`);return{};}
module.exports={endpoint:'SetWeaponRack',reqType:'CSSetWeaponRackReq',resType:'Empty',handler};
