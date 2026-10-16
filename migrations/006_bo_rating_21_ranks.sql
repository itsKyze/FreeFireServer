-- BO РЕЙТИНГ: 21-rank ladder, separate from ordinary БИТВА ОТРЯДОВ.
-- BO rating is represented by the existing CS ranking protobuf fields and is
-- persisted in accounts.state.cs_ranking.
-- Ladder: rank 5..25, five visible stars per rank, +1 star per BO-RATING win.
-- Ordinary CS uses match_mode=1 and is never changed by this migration.
UPDATE accounts
SET state = jsonb_set(
  jsonb_set(
    jsonb_set(
      COALESCE(state, '{}'::jsonb),
      '{cs_ranking}',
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
        'cs_ranking_bot_points', 0
      ),
      true
    ),
    '{cs_rank}', '5'::jsonb, true
  ),
  '{cs_ranking_points}', '0'::jsonb, true
)
WHERE state IS NULL
   OR NOT (state ? 'cs_ranking')
   OR COALESCE((state->'cs_ranking'->>'rank')::int, 0) < 5
   OR COALESCE((state->'cs_ranking'->>'rank')::int, 0) > 25;

CREATE INDEX IF NOT EXISTS idx_accounts_bo_rating_points
  ON accounts (((state->>'cs_ranking_points')::bigint));
