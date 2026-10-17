UPDATE accounts 
SET level = 80, 
    nickname = '[b][FF0000]OWNER [0000FF]KyzeDev', 
    state = jsonb_set(
      jsonb_set(
        jsonb_set(
          jsonb_set(
            jsonb_set(
              jsonb_set(
                COALESCE(state, '{}'::jsonb),
                '{role}', '1023'::jsonb
              ),
              '{nickname}', '"[b][FF0000]OWNER [0000FF]KyzeDev"'::jsonb
            ),
            '{gems}', '999999'::jsonb
          ),
          '{gold}', '999999'::jsonb
        ),
        '{coins}', '999999'::jsonb
      ),
      '{level}', '80'::jsonb
    ) 
WHERE account_id = 10000001;
