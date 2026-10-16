-- Wipe all player/auth data while KEEPING every table, index and schema.
-- Run from the project directory:
--   docker compose exec -T postgres psql -U ff -d freefire -f /tmp/clear-freefire.sql
--
-- Easier one-liner is shown in the README/answer.

DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename
    FROM pg_tables
    WHERE schemaname IN ('public', 'auth')
      AND tablename NOT LIKE 'spatial_%'
  LOOP
    EXECUTE format(
      'TRUNCATE TABLE %I.%I RESTART IDENTITY CASCADE',
      r.schemaname, r.tablename
    );
  END LOOP;
END $$;
