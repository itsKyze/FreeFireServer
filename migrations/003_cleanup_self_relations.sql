-- 1.69.1 safety cleanup: old friend blobs/backfills must never expose an account
-- as its own friend or friend-request target.
DELETE FROM friendships WHERE a = b;
DELETE FROM friend_requests WHERE target_id = from_id;
