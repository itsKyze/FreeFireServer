-- Requested test/admin account: 10000152.
-- Red nickname, role 100, EP badge count 1,280,372 and Grandmaster rank mirrors.
UPDATE accounts
SET
  nickname = '[FF0000]KIR',
  state = jsonb_set(
    jsonb_set(
      jsonb_set(
        jsonb_set(
          jsonb_set(
            jsonb_set(
              jsonb_set(
                jsonb_set(
                  COALESCE(state, '{}'::jsonb),
                  '{role}', '100'::jsonb, true
                ),
                '{ep_badge_id}', '1001000047'::jsonb, true
              ),
              '{ep_badge_count}', '1280372'::jsonb, true
            ),
            '{nickname}', '"[FF0000]KIR"'::jsonb, true
          ),
          '{rank}', '25'::jsonb, true
        ),
        '{ranking_points}', '104'::jsonb, true
      ),
      '{cs_rank}', '25'::jsonb, true
    ),
    '{cs_star}', '4'::jsonb, true
  )
WHERE account_id = 10000152;

UPDATE accounts
SET state = jsonb_set(
  jsonb_set(
    jsonb_set(
      jsonb_set(
        jsonb_set(COALESCE(state, '{}'::jsonb), '{cs_ranking}',
          jsonb_build_object('season_id',1,'rank',25,'max_rank',25,'star',4,'ranking_points',104,'show_rank',true), true),
        '{bo_ranking}',
          jsonb_build_object('season_id',1,'rank',25,'max_rank',25,'star',4,'ranking_points',104,'show_rank',true), true
      ),
      '{bo_rank}', '25'::jsonb, true
    ),
    '{bo_star}', '4'::jsonb, true
  ),
  '{bo_ranking_points}', '104'::jsonb, true
)
WHERE account_id = 10000152;
