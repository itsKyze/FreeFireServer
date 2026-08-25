-- =============================================================================
-- Fix Elite Pass: set EP44 (badge #4) on all existing accounts
-- Badge ID: 1001000044
-- Only one pass shown (Elite Pass Plus is disabled)
-- =============================================================================

UPDATE accounts
SET state = state
  || jsonb_build_object('ep_event_id', 44)
  || jsonb_build_object('ep_badge_id', 1001000044)
  || jsonb_build_object('elite_pass', true)
  || jsonb_build_object('owned_fp_challenge', false)
  || jsonb_build_object('ep_badge_count', 999)
WHERE state IS NOT NULL;

-- Verify result
SELECT
  account_id,
  nickname,
  (state->>'ep_event_id')::int         AS ep_season,
  state->>'ep_badge_id'                AS badge_id,
  (state->>'elite_pass')::bool         AS has_pass,
  (state->>'owned_fp_challenge')::bool AS has_plus
FROM accounts
ORDER BY account_id;
