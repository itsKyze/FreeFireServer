CREATE SCHEMA IF NOT EXISTS auth;
CREATE TABLE IF NOT EXISTS auth.registration_keys (
  key TEXT PRIMARY KEY,
  account_id TEXT NULL,
  used_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS account_id TEXT NULL;
ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS used_at TIMESTAMPTZ NULL;
ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();
CREATE UNIQUE INDEX IF NOT EXISTS registration_keys_account_unique
  ON auth.registration_keys(account_id) WHERE account_id IS NOT NULL;
