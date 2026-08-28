-- 004_anticheat.sql
-- Production Server-Side Anti-Cheat Persistent Schema

-- 1. Anti-Cheat Evidence Records
CREATE TABLE IF NOT EXISTS anti_cheat_evidence (
    evidence_id TEXT PRIMARY KEY,
    account_id BIGINT NOT NULL,
    open_id TEXT,
    player_name TEXT,
    match_id BIGINT,
    session_id TEXT,
    cheat_type TEXT NOT NULL,
    score DOUBLE PRECISION NOT NULL,
    confidence DOUBLE PRECISION NOT NULL,
    reason TEXT NOT NULL,
    sha256_hash TEXT NOT NULL,
    telemetry_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
    signals JSONB NOT NULL DEFAULT '[]'::jsonb,
    position JSONB,
    target JSONB,
    weapon_id INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ac_evidence_account ON anti_cheat_evidence (account_id);
CREATE INDEX IF NOT EXISTS idx_ac_evidence_created ON anti_cheat_evidence (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ac_evidence_cheat_type ON anti_cheat_evidence (cheat_type);

-- 2. Anti-Cheat Detection Event Signals
CREATE TABLE IF NOT EXISTS anti_cheat_detections (
    id BIGSERIAL PRIMARY KEY,
    account_id BIGINT NOT NULL,
    player_id BIGINT,
    match_id BIGINT,
    cheat_type TEXT NOT NULL,
    score DOUBLE PRECISION NOT NULL,
    confidence DOUBLE PRECISION NOT NULL,
    reason TEXT NOT NULL,
    evidence_id TEXT,
    action_taken TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ac_detections_account ON anti_cheat_detections (account_id);
CREATE INDEX IF NOT EXISTS idx_ac_detections_created ON anti_cheat_detections (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ac_detections_action ON anti_cheat_detections (action_taken);

-- 3. Permanent & Temporary Account Bans
CREATE TABLE IF NOT EXISTS account_bans (
    id BIGSERIAL PRIMARY KEY,
    account_id BIGINT UNIQUE NOT NULL,
    open_id TEXT,
    reason TEXT NOT NULL,
    cheat_type TEXT NOT NULL,
    evidence_id TEXT,
    permanent BOOLEAN NOT NULL DEFAULT TRUE,
    banned_by TEXT NOT NULL DEFAULT 'anticheat',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    unbanned_at TIMESTAMPTZ,
    unbanned_by TEXT,
    unban_reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_ac_bans_account ON account_bans (account_id);
CREATE INDEX IF NOT EXISTS idx_ac_bans_active ON account_bans (is_active);

-- 4. Anti-Cheat Action Audit Logs
CREATE TABLE IF NOT EXISTS anti_cheat_actions (
    id BIGSERIAL PRIMARY KEY,
    account_id BIGINT NOT NULL,
    match_id BIGINT,
    action TEXT NOT NULL,
    reason TEXT,
    score DOUBLE PRECISION,
    confidence DOUBLE PRECISION,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ac_actions_account ON anti_cheat_actions (account_id);
CREATE INDEX IF NOT EXISTS idx_ac_actions_created ON anti_cheat_actions (created_at DESC);
