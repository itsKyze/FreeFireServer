"use strict";

// Complete endpoint_map coverage. Real endpoint modules load after this file and
// therefore override these handlers. This layer is intentionally proto-driven: it
// resolves the exact request/response types from src/protocol/protos.js and returns
// a type-safe object instead of the old empty _stubs response.
const ENDPOINT_MAP = require("../../protocol/endpoint_map.json");
const { lookup } = require("../protocol/protos");
const { requireAccount } = require("./_shared");

const MUTATING = /^(Select|Choose|Set|Toggle|Save|Update|Modify|Activate|Unlock|Claim|Purchase|Exchange|Buy|Spin|Draw|Open|Finish|Start|Feed|Rename|Send|Invite|Approve|Decline|Request|Create|Quit|Dismiss|Remove|Reset|Confirm|Revoke|Upload|Subscribe|Install|Eliminate|Help|Token|Supercar|RoleDebris|Apply|Verify|Complete|Mystery|Festival|MusicFest|Veteran)/i;

function n(v,d=0){const x=Number(v);return Number.isFinite(x)?x:d;}
function accountBase(a){return a||{};}
function scalar(field, account, req){
  const name=field.name.toLowerCase(); const a=accountBase(account);
  if(name.includes("account_id")||name==="uid"||name==="member_id"||name==="player_id") return n(a.uid);
  if(name.includes("nickname")||name.includes("name")) return String(a.nickname||"Player");
  if(name==="region"||name.includes("country")||name.includes("language")) return String(a.region||process.env.SERVER_REGION||"ME");
  if(name.includes("level")) return n(a.level,1);
  if(name.includes("exp")) return n(a.exp);
  if(name.includes("rank") && !name.includes("ranking")) return n(a.rank,1);
  if(name.includes("ranking_points")) return n(a.ranking_points);
  if(name.includes("coins")) return n(a.coins);
  if(name.includes("gem")) return n(a.gems);
  if(name.includes("clan_id")) return n(a.clan&&a.clan.id);
  if(name.includes("head_pic")) return n(a.selected_items&&a.selected_items.head_pic);
  if(name.includes("avatar_id")) return n(a.selected_items&&a.selected_items.avatar_id);
  if(name.includes("banner_id")) return n(a.selected_items&&a.selected_items.banner_id);
  if(name.includes("pet_id")) return n(a.pet&&a.pet.id);
  if(name.includes("skin_id")) return n(a.pet&&a.pet.skin_id);
  if(name.includes("time")||name.includes("timestamp")) return Math.floor(Date.now()/1000);
  if(name.includes("count")||name.includes("num")||name.includes("total")) return 0;
  if(name.includes("percent")) return 0;
  if(name.includes("position")) return 0;
  if(name.includes("id")) return 0;
  return field.type==="string"?"":0;
}

function messageObject(T, account, req, depth=0){
  if(!T||depth>2) return {};
  const out={};
  for(const f of T.fieldsArray){
    if(f.repeated){ out[f.name]=repeatedValue(f,account,req,depth+1); continue; }
    if(f.resolvedType && f.resolvedType.fieldsArray){ out[f.name]=messageObject(f.resolvedType,account,req,depth+1); continue; }
    if(f.resolvedType && f.resolvedType.values){ out[f.name]=0; continue; }
    out[f.name]=scalar(f,account,req);
  }
  return out;
}

function repeatedValue(f,account,req,depth){
  if(f.resolvedType && f.resolvedType.fieldsArray){
    const fields=f.resolvedType.fieldsArray;
    const hasAccount=fields.some(x=>/account_id|member_id|player_id|friend_id/i.test(x.name));
    if(hasAccount && account){
      const x=messageObject(f.resolvedType,account,req,depth);
      return [x];
    }
    return [];
  }
  return [];
}

async function generic(req,ctx){
  const account=requireAccount(ctx);
  const endpoint=ctx.endpoint||"";
  if(account && MUTATING.test(endpoint)){
    account.endpoint_state=account.endpoint_state||{};
    account.endpoint_state[endpoint]={request:req||{},updated_at:Date.now()};
    // Bound the generic state cache so a client cannot grow the JSON document
    // without limit by repeatedly invoking feature endpoints.
    const keys=Object.keys(account.endpoint_state);
    if(keys.length>250) delete account.endpoint_state[keys[0]];
    if(ctx.savePlayer) ctx.savePlayer();
  }
  const type=lookup(ctx.resTypeName);
  if(!type) return {};
  return messageObject(type,account,req||{});
}

const seen=new Set();
const endpoints=[];
for(const e of ENDPOINT_MAP){
  if(!e||!e.endpoint||seen.has(e.endpoint)) continue;
  seen.add(e.endpoint);
  endpoints.push({endpoint:e.endpoint,reqType:e.reqType||null,resType:e.resType||"Empty",handler:generic,fallback:true});
}
module.exports={endpoints};
