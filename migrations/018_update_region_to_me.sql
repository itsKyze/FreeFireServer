-- Migration 018: Update default server region to 'ME' (Middle East)
-- Updates all existing accounts from 'RU' (or NULL) to 'ME' both in the
-- denormalized `region` column and within the JSONB `state` document.

UPDATE accounts
SET 
  region = 'ME',
  state = jsonb_set(
    COALESCE(state, '{}'::jsonb),
    '{region}',
    '"ME"'::jsonb,
    true
  )
WHERE region = 'RU' OR region IS NULL OR state->>'region' = 'RU' OR state->>'region' IS NULL;

-- Update clan metadata region in clans table
UPDATE clans
SET meta = jsonb_set(
  COALESCE(meta, '{}'::jsonb),
  '{region}',
  '"ME"'::jsonb,
  true
)
WHERE meta->>'region' = 'RU' OR meta->>'region' IS NULL;

-- Update clan.region inside account state if account is in a clan
UPDATE accounts
SET state = jsonb_set(
  state,
  '{clan,region}',
  '"ME"'::jsonb,
  true
)
WHERE state->'clan' IS NOT NULL AND (state->'clan'->>'region' = 'RU' OR state->'clan'->>'region' IS NULL);

