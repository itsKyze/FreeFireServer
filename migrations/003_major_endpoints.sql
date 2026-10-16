-- Major account endpoint persistence. Existing accounts are not modified.
CREATE TABLE IF NOT EXISTS account_identities (
  account_id BIGINT NOT NULL REFERENCES accounts(account_id) ON DELETE CASCADE,
  identity_kind TEXT NOT NULL,
  open_id TEXT NOT NULL,
  platform_type INTEGER NOT NULL DEFAULT 0,
  access_token TEXT,
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (identity_kind, open_id),
  UNIQUE (account_id, identity_kind)
);
CREATE INDEX IF NOT EXISTS idx_account_identities_account ON account_identities(account_id);
CREATE INDEX IF NOT EXISTS idx_account_identities_open_id ON account_identities(open_id);

ALTER TABLE accounts ADD COLUMN IF NOT EXISTS deleted_at BIGINT;
CREATE INDEX IF NOT EXISTS idx_accounts_deleted_at ON accounts(deleted_at);

CREATE TABLE IF NOT EXISTS leaderboard_snapshots (
  board_type INTEGER NOT NULL,
  season_id INTEGER NOT NULL DEFAULT 7,
  account_id BIGINT REFERENCES accounts(account_id) ON DELETE CASCADE,
  clan_id BIGINT REFERENCES clans(clan_id) ON DELETE CASCADE,
  score DOUBLE PRECISION NOT NULL DEFAULT 0,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (board_type, season_id, account_id, clan_id)
);
CREATE INDEX IF NOT EXISTS idx_leaderboard_accounts ON leaderboard_snapshots(board_type, season_id, score DESC);
CREATE INDEX IF NOT EXISTS idx_leaderboard_clans ON leaderboard_snapshots(board_type, season_id, score DESC);
