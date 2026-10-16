'use strict';
const { requireAccount, getPet, ownedPetIds, num, ensurePetFood, PET_FOOD_ID, PET_FOOD_COUNT } = require('./_pet');
function handler(req,ctx){
 const a=requireAccount(ctx); if(!a)return{}; const petId=num(req&&req.pet_id); if(!ownedPetIds(a).includes(petId)){ctx.ret=2;return{}};
 const foodId=num(req&&req.food_id,PET_FOOD_ID); const requested=Math.max(1,num(req&&req.food_num,1));
 const food=ensurePetFood(a); if(foodId!==PET_FOOD_ID && foodId<=0){ctx.ret=3;return{}};
 const oldLevel=Math.max(1,num(getPet(a,petId,true).level,1)), oldExp=Math.max(0,num(getPet(a,petId,true).exp,0));
 const pet=getPet(a,petId,true); const foodNum=Math.min(requested, Math.max(0,num(food.cnt,PET_FOOD_COUNT))); if(foodNum<=0){ctx.ret=4;return{}};
 const addExp=foodNum*100; let newExp=oldExp+addExp,newLevel=oldLevel; while(newLevel<7 && newExp>=newLevel*100){newExp-=newLevel*100;newLevel++;} if(newLevel>=7)newExp=0;
 pet.level=newLevel;pet.exp=newExp; food.cnt=Math.max(0,num(food.cnt)-foodNum);food.history_owned_cnt=Math.max(num(food.history_owned_cnt),PET_FOOD_COUNT);
 if(food.cnt===0) food.cnt=PET_FOOD_COUNT;
 if(a.pet&&num(a.pet.id)===petId){a.pet.level=newLevel;a.pet.exp=newExp;}
 ctx.savePlayer(); return {old_level:oldLevel,new_level:newLevel,old_exp:oldExp,new_exp:newExp,add_exp:addExp};
}
module.exports={endpoint:'FeedPet',reqType:'CSFeedPetReq',resType:'CSFeedPetRes',handler};
