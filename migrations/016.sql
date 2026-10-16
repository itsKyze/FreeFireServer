ALTER TABLE auth.registration_keys ADD COLUMN IF NOT EXISTS key_code TEXT;
UPDATE auth.registration_keys SET key_code = key WHERE key_code IS NULL;
