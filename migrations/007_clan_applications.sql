CREATE TABLE IF NOT EXISTS clan_applications (
  clan_id BIGINT NOT NULL REFERENCES clans(clan_id) ON DELETE CASCADE,
  account_id BIGINT NOT NULL REFERENCES accounts(account_id) ON DELETE CASCADE,
  created_at BIGINT NOT NULL,
  PRIMARY KEY (clan_id, account_id)
);
CREATE INDEX IF NOT EXISTS idx_clan_applications_account ON clan_applications(account_id);
