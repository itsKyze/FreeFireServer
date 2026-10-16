-- CS Rank season: 12.09.2026 00:00:00 UTC -> 20.05.2027 23:59:59 UTC.
-- Rank state is also initialized lazily by src/handlers/_csRanking.js.
UPDATE accounts
SET state = jsonb_set(
  COALESCE(state, '{}'::jsonb),
  '{cs_ranking}',
  COALESCE(
    state->'cs_ranking',
    '{"season_id":1,"ranking_points":0,"rank":1,"star":0,"max_rank":1,"peak_rank_pos":0,"games_played":0,"wins":0,"kills":0,"deaths":0,"damage":0,"hang_ups":0,"is_hang_up_ban":false,"star_protect_points":0,"cs_ranking_bot_points":0}'::jsonb
  ),
  true
)
WHERE state IS NOT NULL;

UPDATE accounts
SET state = jsonb_set(
  jsonb_set(
    state,
    '{cs_rank}',
    to_jsonb(COALESCE((state->'cs_ranking'->>'rank')::int, 1)),
    true
  ),
  '{cs_ranking_points}',
  to_jsonb(COALESCE((state->'cs_ranking'->>'ranking_points')::int, 0)),
  true
)
WHERE state IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_accounts_cs_rank
  ON accounts (((state->>'cs_rank')::bigint));

CREATE INDEX IF NOT EXISTS idx_accounts_cs_ranking_points
  ON accounts (((state->'cs_ranking'->>'ranking_points')::bigint));
