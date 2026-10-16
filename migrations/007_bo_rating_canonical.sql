-- Canonical BO-RATING state. Keep it separate from ordinary CS/BR rank.
-- Older 006 initialized cs_ranking, while the runtime uses bo_ranking; create the
-- independent BO ladder without copying the ordinary CS rank into it.
UPDATE accounts
SET state = jsonb_set(
  COALESCE(state, '{}'::jsonb),
  '{bo_ranking}',
  jsonb_build_object(
    'season_id', 1,
    'ranking_points', 0,
    'rank', 5,
    'star', 0,
    'max_rank', 5,
    'peak_rank_pos', 0,
    'games_played', 0,
    'wins', 0,
    'kills', 0,
    'deaths', 0,
    'damage', 0,
    'hang_ups', 0,
    'is_hang_up_ban', false,
    'star_protect_points', 0,
    'bo_ranking_bot_points', 0
  ),
  true
)
WHERE state IS NULL OR NOT (state ? 'bo_ranking');

CREATE INDEX IF NOT EXISTS idx_accounts_bo_ranking_points
  ON accounts (((state->'bo_ranking'->>'ranking_points')::bigint));
