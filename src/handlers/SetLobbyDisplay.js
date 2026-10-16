'use strict';
const { requireAccount }=require('./_shared');
function handler(req,ctx){const a=requireAccount(ctx);if(!a)return{};a.selected_items=a.selected_items||{};a.selected_items.lobby_display={display_slot_type:Number(req&&req.display_slot_type||0),display_slot_id:Number(req&&req.display_slot_id||0),auto_rotate:Number(req&&req.auto_rotate||0)};ctx.savePlayer();ctx.logger.info(`[SetLobbyDisplay] uid=${a.uid} type=${a.selected_items.lobby_display.display_slot_type} id=${a.selected_items.lobby_display.display_slot_id} rotate=${a.selected_items.lobby_display.auto_rotate}`);return{};}
module.exports={endpoint:'SetLobbyDisplay',reqType:'CSSetLobbyDisplaySlotsReq',resType:'Empty',handler};
