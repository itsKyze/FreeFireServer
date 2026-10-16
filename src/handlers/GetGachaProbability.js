'use strict';
const CHEST_ID=16,CHEST_SUB_ID=4614;
function handler(req,ctx){const chestId=Number(req&&req.chest_id)||CHEST_ID,sub=Number(req&&req.chest_sub_id)||CHEST_SUB_ID;ctx.logger.info(`[gacha] GetGachaProbability chest=${chestId} sub=${sub}`);return{rare_pr:[{rare:1,probability:8500},{rare:2,probability:1200},{rare:3,probability:250},{rare:4,probability:49},{rare:5,probability:1}],level_pr:[{level:2,rare_pr:[{rare:1,probability:8000},{rare:2,probability:1500},{rare:3,probability:450},{rare:4,probability:50}]},{level:3,rare_pr:[{rare:2,probability:5000},{rare:3,probability:3000},{rare:4,probability:1900},{rare:5,probability:100}]}]};}
module.exports={endpoint:'GetGachaProbability',reqType:'CSGetLotteryProbabilityReq',resType:'CSGetLotteryProbabilityRes',handler};
