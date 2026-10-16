'use strict';

// Импортируем репозиторий, если нужна логика БД
const { getRepo } = require('../db/repo');

async function handler(reqObj, ctx) {
    ctx.logger.info('[GetManualAllMapRewardStates] Processing request...');
    
    const repo = getRepo();
    
    try {
        // ЗАГЛУШКА: пока нет реальной логики, возвращаем пустой список
        // В будущем замени на: const rewards = await repo.getAllMapRewards();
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
    reqType: 'CSGetManualAllMapRewardStatesReq', // <-- ВОТ ЭТО ИСПРАВЛЯЕТ ОШИБКУ 'null'
    resType: 'CSGetManualAllMapRewardStatesRes',
    handler
};
