-- Migration 003: Account Visibility & Leaderboard Indexes
-- Ensures all accounts are visible to search, social systems, and leaderboards.

-- 1. Ensure region default is never empty or null
UPDATE accounts SET region = 'BR' WHERE region IS NULL OR region = '';

-- 2. Leaderboard view/table for fast rank lookups
CREATE TABLE IF NOT EXISTS leaderboards (
  season_id      INTEGER NOT NULL DEFAULT 1,
  region         TEXT NOT NULL DEFAULT 'BR',
  account_id     BIGINT NOT NULL REFERENCES accounts(account_id) ON DELETE CASCADE,
  ranking_points INTEGER NOT NULL DEFAULT 1000,
  updated_at     BIGINT,
  PRIMARY KEY (season_id, region, account_id)
);

CREATE INDEX IF NOT EXISTS idx_leaderboards_rank
  ON leaderboards (season_id, region, ranking_points DESC);

-- 3. Case-insensitive search index on accounts
CREATE INDEX IF NOT EXISTS idx_accounts_lower_nickname ON accounts (LOWER(nickname));
CREATE INDEX IF NOT EXISTS idx_accounts_region ON accounts (region);
