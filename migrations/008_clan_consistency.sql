-- 008_clan_consistency.sql
-- Final relational/JSON clan synchronization. Safe to run repeatedly.
-- (transaction provided by src/db/migrate.js; an inner BEGIN caused "transaction already/not in progress" warnings and defeated the runner rollback)

-- Every existing clan owner must also be a member with captain role.
INSERT INTO clan_members (clan_id, account_id, role, joined_at)
SELECT c.clan_id, c.owner_id, 3, COALESCE(c.created_at, (extract(epoch from now())*1000)::bigint)
FROM clans c
WHERE c.owner_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM clan_members cm
    WHERE cm.clan_id=c.clan_id AND cm.account_id=c.owner_id
  )
ON CONFLICT (clan_id, account_id) DO UPDATE SET role=3;

-- One account may belong to only one clan. Keep its oldest membership row and
-- remove duplicate memberships before synchronizing accounts.
WITH ranked AS (
  SELECT clan_id, account_id,
         ROW_NUMBER() OVER (
           PARTITION BY account_id
           ORDER BY joined_at ASC NULLS LAST, clan_id ASC
         ) AS rn
  FROM clan_members
)
DELETE FROM clan_members cm
USING ranked r
WHERE cm.clan_id=r.clan_id
  AND cm.account_id=r.account_id
  AND r.rn>1;

-- Relational membership is canonical for the indexed account column.
UPDATE accounts a
SET clan_id=cm.clan_id
FROM clan_members cm
WHERE cm.account_id=a.account_id;

UPDATE accounts a
SET clan_id=0
WHERE COALESCE(a.clan_id,0)<>0
  AND NOT EXISTS (
    SELECT 1 FROM clan_members cm WHERE cm.account_id=a.account_id
  );

-- Synchronize the legacy JSON representation too. A number/string role is
-- accepted by the server adapter; strings match the old 1.69.1 state shape.
UPDATE accounts a
SET state = jsonb_set(
  jsonb_set(
    COALESCE(a.state,'{}'::jsonb),
    '{clan}',
    jsonb_build_object(
      'id', cm.clan_id,
      'name', c.name,
      'role', CASE cm.role
        WHEN 3 THEN 'captain'
        WHEN 4 THEN 'deputy_captain'
        WHEN 2 THEN 'vice_captain'
        ELSE 'member'
      END,
      'captain_id', COALESCE(c.owner_id,0),
      'level', COALESCE((c.meta->>'clan_level')::int,1),
      'clan_level', COALESCE((c.meta->>'clan_level')::int,1),
      'capacity', COALESCE((c.meta->>'capacity')::int,60),
      'announcement', COALESCE(c.meta->>'announcement',''),
      'slogan', COALESCE(c.meta->>'slogan',''),
      'region', COALESCE(c.meta->>'region',a.region,'RU'),
      'clan_logo', COALESCE(c.meta->>'clan_logo',''),
      'clan_badge_id', COALESCE((c.meta->>'clan_badge_id')::int,0),
      'entry_type', COALESCE((c.meta->>'entry_type')::int,0),
      'entry_level', COALESCE((c.meta->>'entry_level')::int,0),
      'entry_rank', COALESCE((c.meta->>'entry_rank')::int,0),
      'entry_cs_rank', COALESCE((c.meta->>'entry_cs_rank')::int,0),
      'area_id', COALESCE((c.meta->>'area_id')::int,0),
      'play_style', COALESCE((c.meta->>'play_style')::int,0)
    )::jsonb,
    true
  ),
  '{clan_id}',
  to_jsonb(cm.clan_id),
  true
)
FROM clan_members cm
JOIN clans c ON c.clan_id=cm.clan_id
WHERE cm.account_id=a.account_id;

-- Clear stale JSON membership for accounts that are no longer members.
UPDATE accounts a
SET state = jsonb_set(
  jsonb_set(COALESCE(a.state,'{}'::jsonb), '{clan_id}', '0'::jsonb, true),
  '{clan}',
  jsonb_build_object('id',0,'name',NULL,'role','none','rank',0,'points',0,'members', jsonb_build_array()),
  true
)
WHERE COALESCE(a.clan_id,0)=0
  AND (
    COALESCE(a.state->'clan'->>'id','') <> ''
    OR COALESCE(a.state->>'clan_id','') <> ''
  );

-- (transaction provided by src/db/migrate.js; an inner COMMIT caused "transaction already/not in progress" warnings and defeated the runner rollback)
