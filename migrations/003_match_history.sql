-- Match history fields used by GetMatchStatsHistory.
-- Safe to run more than once.
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS damage INTEGER NOT NULL DEFAULT 0;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS game_mode INTEGER NOT NULL DEFAULT 15;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS match_mode INTEGER NOT NULL DEFAULT 1;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS map_id INTEGER NOT NULL DEFAULT 1;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS created_at BIGINT;
ALTER TABLE match_results ADD COLUMN IF NOT EXISTS ended_at BIGINT;

CREATE INDEX IF NOT EXISTS idx_match_results_account_time
  ON match_results (account_id, settled_at DESC);
CREATE INDEX IF NOT EXISTS idx_match_results_match
  ON match_results (match_id);
