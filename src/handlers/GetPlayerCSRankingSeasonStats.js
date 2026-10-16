
'use strict';
const { getRepo } = require('../db/repo');
const { requireAccount } = require('./_shared');
const { playerInfo, normalize } = require('./_boRanking');

async function handler(reqObj, ctx) {
  const requester = requireAccount(ctx); if (!requester) return {};
  const id = Number(reqObj && reqObj.account_id || requester.uid);
  const account = id === Number(requester.uid) ? requester : await getRepo().getById(id);
  if (!account) return {};
  const s = normalize(account);
  const requested = Number(reqObj && reqObj.season_id || s.season_id);
  return {
    season_id: requested || s.season_id,
    ranking_stats: {
      account_id: id,
      games_played: s.games_played,
      wins: s.wins,
      kills: s.kills,
      detailed_stats: {
        mvp_count: Number(s.mvp_count || 0),
        double_kills: Number(s.double_kills || 0),
        triple_kills: Number(s.triple_kills || 0),
        four_kills: Number(s.four_kills || 0),
        damage: s.damage,
        head_shot_kills: Number(s.head_shot_kills || 0),
        knock_downs: Number(s.knock_downs || 0),
        revivals: Number(s.revivals || 0),
        assists: Number(s.assists || 0),
        deaths: s.deaths
      }
    }
  };
}
module.exports = { endpoint: 'GetPlayerCSRankingSeasonStats', reqType: 'CSPlayerCSRankingSeasonStatsReq', resType: 'CSPlayerCSRankingSeasonStatsRes', handler };
