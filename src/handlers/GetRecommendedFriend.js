/**
 * GetRecommendedFriend
 * Возвращает список рекомендованных игроков (похожий ранг, тот же регион и т.д.)
 * Аналог логики из GetFriend, но с фильтрацией и лимитом.
 */

'use strict';

const { requireAccount } = require('./_shared');
const { getRepo } = require('../db/repo');
const { accountToPresence } = require('./_shared');

async function handler(reqObj, ctx) {
  const account = requireAccount(ctx);
  if (!account) return {};

  const now = Math.floor(Date.now() / 1000);
  
  // --- НАСТРОЙКИ РЕКОМЕНДАЦИЙ ---
  const RECOMMENDATION_LIMIT = 20; // Сколько друзей показать
  const RANK_TOLERANCE = 5;         // Допустимое отклонение ранга (например, если у тебя 21, ищем от 16 до 26)
  
  try {
    // 1. Получаем данные текущего игрока, чтобы знать его параметры
    // В реальном коде они уже есть в account, но если нет - можно подтянуть
    const myRank = account.rank || 1;
    const myRegion = account.region || 'RU';
    
    // 2. Получаем кандидатов из БД с фильтрацией
    // ВАЖНО: В репозитории (repo) должен быть метод getRecommendedFriends, 
    // который делает SELECT с WHERE rank BETWEEN ... LIMIT ...
    // Если такого метода нет, см. вариант "Fallback" ниже.
    
    const candidates = await getRepo().getRecommendedFriends({
      currentUid: account.uid,
      minRank: Math.max(1, myRank - RANK_TOLERANCE),
      maxRank: myRank + RANK_TOLERANCE,
      region: myRegion,
      limit: RECOMMENDATION_LIMIT * 2 // Берем чуть больше, чтобы отсеять себя и уже добавленных друзей
    });

    if (!candidates || candidates.length === 0) {
      ctx.logger.warn(`[GetRecommendedFriend] No candidates found for uid=${account.uid}`);
      return { rand_friend_list: [], common_friend_list: [] };
    }

    // 3. Фильтруем: убираем самого себя и тех, кто уже в друзьях
    // Для этого нужно получить список ID друзей (как в GetFriend)
    const selfId = Number(account.uid);
    const friendIds = new Set((await getRepo().getFriendIds(selfId)).map(Number));

    let recommended = candidates.filter(acc => {
      const id = Number(acc.uid || acc.account_id);
      if (!id || id === selfId) return false;
      if (friendIds.has(id)) return false;
      return true;
    });

    // Обрезаем до лимита
    recommended = recommended.slice(0, RECOMMENDATION_LIMIT);

    // 4. Формируем ответ (конвертируем в формат присутствия, как в GetFriend)
    const result = recommended.map((acc) => {
      return accountToPresence(acc, now);
    });

    ctx.logger.info(`[GetRecommendedFriend] uid=${account.uid} -> ${result.length} recommendations`);
    // CSGetRecommendedFriendRes fields are rand_friend_list and
    // common_friend_list. `recommended_friends` is not a proto field and was
    // therefore silently discarded by protobufjs.
    return { rand_friend_list: result, common_friend_list: [] };

  } catch (err) {
    ctx.logger.error(`[GetRecommendedFriend] Error for uid=${account.uid}: ${err.message}`);
    return { rand_friend_list: [], common_friend_list: [] };
  }
}

module.exports = {
  endpoint: 'GetRecommendedFriend',
  reqType: null,
  resType: null, // Тип ответа будет выведен из endpoint_map.json или резолвиться автоматически
  handler
};
