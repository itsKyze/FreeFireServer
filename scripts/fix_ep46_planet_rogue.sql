-- ==============================================================================
-- Fix Elite Pass → Planet Rogue (EP Season 46)
-- Badge ID: 1001000046
--
-- يُحدّث كل الحسابات الموجودة ليظهر موسم Planet Rogue
-- ==============================================================================

-- 1. تحديث كل الحسابات داخل الـ state JSON
UPDATE accounts
SET state = state
  -- ep_event_id = 46 (Planet Rogue season number)
  || jsonb_build_object('ep_event_id', 46)
  -- ep_badge_id = 1001000046 (Planet Rogue badge)
  || jsonb_build_object('ep_badge_id', 1001000046)
  -- Elite Pass مفعّل
  || jsonb_build_object('elite_pass', true)
  -- Elite Pass Plus مفعّل (الفيرباص الثاني)
  || jsonb_build_object('owned_fp_challenge', true)
  -- عدد الـ badges
  || jsonb_build_object('ep_badge_count', 999)
WHERE state IS NOT NULL;

-- 2. عرض النتيجة
SELECT
  account_id,
  nickname,
  (state->>'ep_event_id')::int   AS ep_season,
  state->>'ep_badge_id'          AS badge_id,
  (state->>'elite_pass')::bool   AS has_pass,
  (state->>'owned_fp_challenge')::bool AS has_plus
FROM accounts
ORDER BY account_id;
