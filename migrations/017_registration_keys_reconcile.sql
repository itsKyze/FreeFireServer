-- Reconcile auth.registration_keys across the conflicting earlier migrations.
--
-- 001/008 created the table with `key` as the primary key. 010/015 tried to create it
-- with `key_code` as the primary key, which was skipped because the table already
-- existed, and 011/016 then added `key_code` as a plain column with no unique
-- constraint. Seed statements written against `key_code` therefore failed with either
--   column "key_code" of relation "registration_keys" does not exist
-- or
--   there is no unique or exclusion constraint matching the ON CONFLICT specification.
--
-- This migration keeps every existing row, makes both columns present and in sync, and
-- gives `key_code` a unique index so `ON CONFLICT (key_code)` works. It is idempotent.
-- NOTE: the auth service itself stores registration codes in auth.keys
-- (auth/shared/src/repositories/keys.pg.js); this table is legacy.
CREATE SCHEMA IF NOT EXISTS auth;

CREATE TABLE IF NOT EXISTS auth.registration_keys (
  key TEXT PRIMARY KEY,
  account_id TEXT NULL,
  used_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS key TEXT;
ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS key_code TEXT;
ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS account_id TEXT;
ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS used_at TIMESTAMPTZ;
ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- Backfill whichever column is missing a value from the other.
UPDATE auth.registration_keys SET key_code = key WHERE key_code IS NULL AND key IS NOT NULL;
UPDATE auth.registration_keys SET key = key_code WHERE key IS NULL AND key_code IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS registration_keys_key_unique
  ON auth.registration_keys (key) WHERE key IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS registration_keys_key_code_unique
  ON auth.registration_keys (key_code);

-- Keep the two columns in sync for future inserts that only set one of them.
CREATE OR REPLACE FUNCTION auth.registration_keys_sync_cols() RETURNS trigger AS $$
BEGIN
  IF NEW.key_code IS NULL THEN NEW.key_code := NEW.key; END IF;
  IF NEW.key IS NULL THEN NEW.key := NEW.key_code; END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS registration_keys_sync_cols ON auth.registration_keys;
CREATE TRIGGER registration_keys_sync_cols
  BEFORE INSERT OR UPDATE ON auth.registration_keys
  FOR EACH ROW EXECUTE FUNCTION auth.registration_keys_sync_cols();
