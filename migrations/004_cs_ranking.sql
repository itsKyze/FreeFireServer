-- CS Rank is stored in accounts.state, alongside the existing player document.
-- No separate CS account/catalog table is created.
UPDATE accounts
SET state = jsonb_set(
  jsonb_set(
    jsonb_set(COALESCE(state,'{}'::jsonb), '{cs_ranking}',
      COALESCE(state->'cs_ranking', '{"season_id":1,"ranking_points":1000,"rank":11,"star":1,"max_rank":11,"peak_rank_pos":0,"games_played":0,"wins":0,"kills":0,"deaths":0,"damage":0,"hang_ups":0,"is_hang_up_ban":false,"star_protect_points":0,"cs_ranking_bot_points":0}'::jsonb)),
    '{cs_rank}', to_jsonb(COALESCE((state->'cs_ranking'->>'rank')::int,11))),
  '{cs_ranking_points}', to_jsonb(COALESCE((state->'cs_ranking'->>'ranking_points')::int,1000)));
CREATE INDEX IF NOT EXISTS idx_accounts_cs_ranking_points
  ON accounts (((state->>'cs_ranking_points')::bigint));
CREATE INDEX IF NOT EXISTS idx_accounts_ep_badge_count
  ON accounts (((state->>'ep_badge_count')::bigint));


-- Separate idempotency ledger for CS Rank. The normal match_results ledger is also
-- used by BR/history, so CS must have its own key to avoid one consumer suppressing
-- the other when both streams carry the same match.
CREATE TABLE IF NOT EXISTS cs_match_results (
  match_id       TEXT NOT NULL,
  account_id     BIGINT NOT NULL,
  kills          INTEGER NOT NULL DEFAULT 0,
  deaths         INTEGER NOT NULL DEFAULT 0,
  win            BOOLEAN NOT NULL DEFAULT FALSE,
  damage         INTEGER NOT NULL DEFAULT 0,
  ranking_delta  INTEGER NOT NULL DEFAULT 0,
  settled_at     BIGINT NOT NULL,
  PRIMARY KEY (match_id, account_id)
);
CREATE INDEX IF NOT EXISTS idx_cs_match_results_account_time
  ON cs_match_results (account_id, settled_at DESC);
