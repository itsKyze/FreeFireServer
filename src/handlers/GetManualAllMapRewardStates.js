'use strict';

// Import repository if DB logic is needed
const { getRepo } = require('../db/repo');

async function handler(reqObj, ctx) {
    ctx.logger.info('[GetManualAllMapRewardStates] Processing request...');
    
    const repo = getRepo();
    
    try {
        // Stub: empty list until real logic is implemented
        // Replace with: const rewards = await repo.getAllMapRewards();
        const rewards = []; 

        return {
            map_rewards: rewards
        };
    } catch (error) {
        ctx.logger.error('[GetManualAllMapRewardStates] Error:', error);
        return { error: 'Failed to fetch map rewards' };
    }
}

module.exports = {
    endpoint: 'GetManualAllMapRewardStates',
    reqType: 'CSGetManualAllMapRewardStatesReq', // Fixes 'null' request type error
    resType: 'CSGetManualAllMapRewardStatesRes',
    handler
};
