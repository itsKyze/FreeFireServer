-- CS Rank / match-mode persistence. Idempotent.
CREATE TABLE IF NOT EXISTS match_results (
  match_id TEXT NOT NULL, account_id BIGINT NOT NULL REFERENCES accounts(account_id) ON DELETE CASCADE,
  coins INTEGER NOT NULL DEFAULT 0, kills INTEGER NOT NULL DEFAULT 0, deaths INTEGER NOT NULL DEFAULT 0,
  win BOOLEAN NOT NULL DEFAULT FALSE, rank_points INTEGER NOT NULL DEFAULT 0, xp INTEGER NOT NULL DEFAULT 0,
  damage INTEGER NOT NULL DEFAULT 0, settled_at BIGINT, game_mode INTEGER NOT NULL DEFAULT 15,
  match_mode INTEGER NOT NULL DEFAULT 1, map_id INTEGER NOT NULL DEFAULT 1, created_at BIGINT, ended_at BIGINT,
  PRIMARY KEY(match_id, account_id)
);
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS game_mode INTEGER NOT NULL DEFAULT 15;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS match_mode INTEGER NOT NULL DEFAULT 1;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS map_id INTEGER NOT NULL DEFAULT 1;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS created_at BIGINT;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS ended_at BIGINT;
CREATE INDEX IF NOT EXISTS idx_match_results_account_mode_time
  ON match_results(account_id, game_mode, match_mode, settled_at DESC);

CREATE TABLE IF NOT EXISTS cs_match_results (
  match_id TEXT NOT NULL,
  account_id BIGINT NOT NULL REFERENCES accounts(account_id) ON DELETE CASCADE,
  kills INTEGER NOT NULL DEFAULT 0,
  deaths INTEGER NOT NULL DEFAULT 0,
  win BOOLEAN NOT NULL DEFAULT FALSE,
  damage INTEGER NOT NULL DEFAULT 0,
  ranking_delta INTEGER NOT NULL DEFAULT 0,
  rank_before INTEGER NOT NULL DEFAULT 0,
  rank_after INTEGER NOT NULL DEFAULT 0,
  star_before INTEGER NOT NULL DEFAULT 0,
  star_after INTEGER NOT NULL DEFAULT 0,
  settled_at BIGINT NOT NULL,
  PRIMARY KEY(match_id, account_id)
);
CREATE INDEX IF NOT EXISTS idx_cs_match_results_account_time
  ON cs_match_results(account_id, settled_at DESC);

-- Initialise missing CS state without touching BR/general rank.
UPDATE accounts
SET state = jsonb_set(
  jsonb_set(
    jsonb_set(COALESCE(state,'{}'::jsonb), '{cs_ranking}',
      COALESCE(state->'cs_ranking', jsonb_build_object(
        'season_id',7,'ranking_points',COALESCE((state->>'cs_ranking_points')::int,1000),
        'rank',COALESCE((state->>'cs_rank')::int,11),'star',COALESCE((state->>'cs_star')::int,1),
        'max_rank',COALESCE((state->>'cs_max_rank')::int,11),'peak_rank_pos',0,
        'games_played',0,'wins',0,'kills',0,'deaths',0,'damage',0,'hang_ups',0,
        'is_hang_up_ban',false,'star_protect_points',0,'cs_ranking_bot_points',0))),
    '{cs_ranking,season_id}', '7'::jsonb),
  '{cs_rank}', to_jsonb(COALESCE((state->'cs_ranking'->>'rank')::int,11)))
WHERE state IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_accounts_cs_ranking_points
  ON accounts (((state->>'cs_ranking_points')::bigint));
