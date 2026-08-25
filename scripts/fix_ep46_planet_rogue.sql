-- ==============================================================================
-- Fix Elite Pass → EP Season 44 (Badge #4 in album - المركبة الفضائية)
-- Badge ID: 1001000044
--
-- يُحدّث كل الحسابات الموجودة ليظهر الشارة الرابعة
-- ==============================================================================

-- تحديث كل الحسابات داخل الـ state JSON
UPDATE accounts
SET state = state
  -- ep_event_id = 44
  || jsonb_build_object('ep_event_id', 44)
  -- ep_badge_id = 1001000044
  || jsonb_build_object('ep_badge_id', 1001000044)
  -- Elite Pass مفعّل
  || jsonb_build_object('elite_pass', true)
  -- Elite Pass Plus مفعّل
  || jsonb_build_object('owned_fp_challenge', true)
  -- عدد الـ badges
  || jsonb_build_object('ep_badge_count', 999)
WHERE state IS NOT NULL;

-- عرض النتيجة
SELECT
  account_id,
  nickname,
  (state->>'ep_event_id')::int        AS ep_season,
  state->>'ep_badge_id'               AS badge_id,
  (state->>'elite_pass')::bool        AS has_pass,
  (state->>'owned_fp_challenge')::bool AS has_plus
FROM accounts
ORDER BY account_id;
