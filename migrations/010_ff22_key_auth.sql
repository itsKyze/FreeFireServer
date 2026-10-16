-- FF22 key-auth compatibility migration. Safe to run repeatedly.
ALTER TABLE auth.accounts ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE auth.accounts ADD COLUMN IF NOT EXISTS password_hash TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS accounts_email_unique ON auth.accounts (lower(email)) WHERE email IS NOT NULL;
CREATE TABLE IF NOT EXISTS auth.registration_keys (key_code TEXT PRIMARY KEY, account_id TEXT, used_at TIMESTAMPTZ);
ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS account_id TEXT;
ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS used_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS registration_keys_account_idx ON auth.registration_keys(account_id);
