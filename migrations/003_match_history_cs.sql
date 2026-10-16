-- Match history + CS ranking persistence for Server 1.69.1.
-- Safe to run repeatedly.
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS damage INTEGER NOT NULL DEFAULT 0;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS game_mode INTEGER NOT NULL DEFAULT 15;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS match_mode INTEGER NOT NULL DEFAULT 1;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS map_id INTEGER NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS idx_match_results_account_time
  ON match_results(account_id, settled_at DESC);

CREATE INDEX IF NOT EXISTS idx_match_results_cs
  ON match_results(account_id, match_mode, settled_at DESC);

-- The rich CS ranking is kept in accounts.state so the existing account document
-- remains the single source of truth and SQLite/Postgres remain compatible.
