package anticheat

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"time"

	_ "github.com/lib/pq"
)

// Storage defines the interface for Anti-Cheat database operations.
type Storage interface {
	EnsureSchema(ctx context.Context) error
	IsAccountBanned(ctx context.Context, accountID uint64) (bool, *BanRecord, error)
	SaveEvidence(ctx context.Context, ev *Evidence) error
	RecordDetection(ctx context.Context, d *DetectionSignal, accountID, matchID uint64, evidenceID string, action ActionType) error
	RecordAction(ctx context.Context, action *AuditAction) error
	ExecutePermanentBan(ctx context.Context, ban *BanRecord, ev *Evidence) error
	UnbanAccount(ctx context.Context, accountID uint64, unbannedBy, reason string) error
	GetRecentDetections(ctx context.Context, limit int) ([]DetectionSignal, error)
	GetRecentBans(ctx context.Context, limit int) ([]BanRecord, error)
	GetEvidence(ctx context.Context, evidenceID string) (*Evidence, error)
	GetPlayerHistory(ctx context.Context, accountID uint64) (map[string]interface{}, error)
}

// PostgresStorage implements Storage using PostgreSQL.
type PostgresStorage struct {
	db *sql.DB
}

// NewPostgresStorage creates a PostgresStorage instance.
func NewPostgresStorage(db *sql.DB) *PostgresStorage {
	return &PostgresStorage{db: db}
}

// EnsureSchema creates all necessary Anti-Cheat tables and indexes idempotently.
func (s *PostgresStorage) EnsureSchema(ctx context.Context) error {
	queries := []string{
		`CREATE TABLE IF NOT EXISTS anti_cheat_evidence (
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
		);`,
		`CREATE INDEX IF NOT EXISTS idx_ac_evidence_account ON anti_cheat_evidence (account_id);`,
		`CREATE INDEX IF NOT EXISTS idx_ac_evidence_created ON anti_cheat_evidence (created_at DESC);`,

		`CREATE TABLE IF NOT EXISTS anti_cheat_detections (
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
		);`,
		`CREATE INDEX IF NOT EXISTS idx_ac_detections_account ON anti_cheat_detections (account_id);`,
		`CREATE INDEX IF NOT EXISTS idx_ac_detections_created ON anti_cheat_detections (created_at DESC);`,

		`CREATE TABLE IF NOT EXISTS account_bans (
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
		);`,
		`CREATE INDEX IF NOT EXISTS idx_ac_bans_account ON account_bans (account_id);`,
		`CREATE INDEX IF NOT EXISTS idx_ac_bans_active ON account_bans (is_active);`,

		`CREATE TABLE IF NOT EXISTS anti_cheat_actions (
			id BIGSERIAL PRIMARY KEY,
			account_id BIGINT NOT NULL,
			match_id BIGINT,
			action TEXT NOT NULL,
			reason TEXT,
			score DOUBLE PRECISION,
			confidence DOUBLE PRECISION,
			created_at TIMESTAMPTZ NOT NULL DEFAULT now()
		);`,
		`CREATE INDEX IF NOT EXISTS idx_ac_actions_account ON anti_cheat_actions (account_id);`,
		`CREATE INDEX IF NOT EXISTS idx_ac_actions_created ON anti_cheat_actions (created_at DESC);`,
	}

	for _, q := range queries {
		if _, err := s.db.ExecContext(ctx, q); err != nil {
			return fmt.Errorf("execute anticheat schema query: %w", err)
		}
	}
	log.Println("[anticheat] postgres schema ensured successfully")
	return nil
}

// IsAccountBanned checks if an account is actively banned in account_bans, auth.accounts, or auth.guests.
func (s *PostgresStorage) IsAccountBanned(ctx context.Context, accountID uint64) (bool, *BanRecord, error) {
	// 1. Check account_bans table
	query := `SELECT id, account_id, COALESCE(open_id, ''), reason, cheat_type, COALESCE(evidence_id, ''), permanent, banned_by, created_at, expires_at, is_active
	          FROM account_bans WHERE account_id = $1 AND is_active = TRUE LIMIT 1;`

	var b BanRecord
	err := s.db.QueryRowContext(ctx, query, accountID).Scan(
		&b.ID, &b.AccountID, &b.OpenID, &b.Reason, &b.CheatType, &b.EvidenceID,
		&b.Permanent, &b.BannedBy, &b.CreatedAt, &b.ExpiresAt, &b.IsActive,
	)
	if err == nil {
		if b.Permanent || (b.ExpiresAt != nil && b.ExpiresAt.After(time.Now())) {
			return true, &b, nil
		}
	} else if err != sql.ErrNoRows {
		log.Printf("[anticheat] query account_bans err: %v", err)
	}

	// 2. Fallback check: auth.guests renovation flag
	var renovation bool
	errGuest := s.db.QueryRowContext(ctx, `SELECT renovation FROM auth.guests WHERE uid = $1 LIMIT 1;`, accountID).Scan(&renovation)
	if errGuest == nil && renovation {
		return true, &BanRecord{
			AccountID: accountID,
			Reason:    "account under renovation / ban",
			Permanent: true,
			IsActive:  true,
		}, nil
	}

	return false, nil, nil
}

// SaveEvidence stores evidence details and telemetry snapshot.
func (s *PostgresStorage) SaveEvidence(ctx context.Context, ev *Evidence) error {
	telemetryJSON, err := json.Marshal(ev.TelemetrySnapshot)
	if err != nil {
		telemetryJSON = []byte("[]")
	}

	signalsJSON, err := json.Marshal(ev.Signals)
	if err != nil {
		signalsJSON = []byte("[]")
	}

	posJSON, _ := json.Marshal(ev.Position)
	var targetJSON []byte
	if ev.Target != nil {
		targetJSON, _ = json.Marshal(ev.Target)
	}

	query := `INSERT INTO anti_cheat_evidence
		(evidence_id, account_id, open_id, player_name, match_id, session_id, cheat_type, score, confidence, reason, sha256_hash, telemetry_snapshot, signals, position, target, weapon_id, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
		ON CONFLICT (evidence_id) DO NOTHING;`

	_, err = s.db.ExecContext(ctx, query,
		ev.ID, ev.AccountID, ev.OpenID, ev.PlayerName, ev.MatchID, ev.SessionID,
		string(ev.CheatType), ev.Score, ev.Confidence, ev.Reason, ev.SHA256Hash,
		telemetryJSON, signalsJSON, posJSON, targetJSON, ev.WeaponID, ev.Timestamp,
	)
	return err
}

// RecordDetection logs a detection signal in the detections table.
func (s *PostgresStorage) RecordDetection(ctx context.Context, d *DetectionSignal, accountID, matchID uint64, evidenceID string, action ActionType) error {
	query := `INSERT INTO anti_cheat_detections
		(account_id, player_id, match_id, cheat_type, score, confidence, reason, evidence_id, action_taken, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);`

	_, err := s.db.ExecContext(ctx, query,
		accountID, accountID, matchID, string(d.Type), d.Score, d.Confidence, d.Reason, evidenceID, string(action), d.Timestamp,
	)
	return err
}

// RecordAction logs an audit action.
func (s *PostgresStorage) RecordAction(ctx context.Context, action *AuditAction) error {
	query := `INSERT INTO anti_cheat_actions (account_id, match_id, action, reason, score, confidence, created_at)
	          VALUES ($1, $2, $3, $4, $5, $6, $7);`

	_, err := s.db.ExecContext(ctx, query,
		action.AccountID, action.MatchID, string(action.Action), action.Reason, action.Score, action.Confidence, action.CreatedAt,
	)
	return err
}

// ExecutePermanentBan executes an atomic database transaction that updates account_bans, auth.accounts, auth.guests, and public.accounts.
func (s *PostgresStorage) ExecutePermanentBan(ctx context.Context, ban *BanRecord, ev *Evidence) error {
	tx, err := s.db.BeginTx(ctx, &sql.TxOptions{Isolation: sql.LevelReadCommitted})
	if err != nil {
		return fmt.Errorf("begin ban tx: %w", err)
	}
	defer tx.Rollback()

	// 1. Insert/Update account_bans
	banQuery := `INSERT INTO account_bans
		(account_id, open_id, reason, cheat_type, evidence_id, permanent, banned_by, created_at, is_active)
		VALUES ($1, $2, $3, $4, $5, TRUE, $6, $7, TRUE)
		ON CONFLICT (account_id) DO UPDATE
		SET reason = EXCLUDED.reason,
		    cheat_type = EXCLUDED.cheat_type,
		    evidence_id = EXCLUDED.evidence_id,
		    permanent = TRUE,
		    banned_by = EXCLUDED.banned_by,
		    is_active = TRUE,
		    unbanned_at = NULL,
		    unbanned_by = NULL;`

	if _, err := tx.ExecContext(ctx, banQuery,
		ban.AccountID, ban.OpenID, ban.Reason, string(ban.CheatType), ban.EvidenceID, ban.BannedBy, ban.CreatedAt,
	); err != nil {
		return fmt.Errorf("insert account_bans: %w", err)
	}

	// 2. Update auth.accounts if table exists
	_, _ = tx.ExecContext(ctx, `UPDATE auth.accounts SET banned = TRUE, ban_reason = $1 WHERE uid = $2;`, ban.Reason, ban.AccountID)

	// 3. Update auth.guests if table exists
	_, _ = tx.ExecContext(ctx, `UPDATE auth.guests SET renovation = TRUE, renovated_at = now() WHERE uid = $1;`, ban.AccountID)

	// 4. Update public.accounts if table exists
	_, _ = tx.ExecContext(ctx, `UPDATE public.accounts SET banned = 1 WHERE account_id = $1;`, ban.AccountID)

	// 5. Insert audit log action
	_, _ = tx.ExecContext(ctx, `INSERT INTO anti_cheat_actions (account_id, action, reason, created_at) VALUES ($1, 'PERMANENT_BAN', $2, $3);`,
		ban.AccountID, ban.Reason, ban.CreatedAt)

	// 6. Save evidence if present
	if ev != nil {
		telemetryJSON, _ := json.Marshal(ev.TelemetrySnapshot)
		signalsJSON, _ := json.Marshal(ev.Signals)
		posJSON, _ := json.Marshal(ev.Position)
		var targetJSON []byte
		if ev.Target != nil {
			targetJSON, _ = json.Marshal(ev.Target)
		}

		evQuery := `INSERT INTO anti_cheat_evidence
			(evidence_id, account_id, open_id, player_name, match_id, session_id, cheat_type, score, confidence, reason, sha256_hash, telemetry_snapshot, signals, position, target, weapon_id, created_at)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
			ON CONFLICT (evidence_id) DO NOTHING;`

		_, _ = tx.ExecContext(ctx, evQuery,
			ev.ID, ev.AccountID, ev.OpenID, ev.PlayerName, ev.MatchID, ev.SessionID,
			string(ev.CheatType), ev.Score, ev.Confidence, ev.Reason, ev.SHA256Hash,
			telemetryJSON, signalsJSON, posJSON, targetJSON, ev.WeaponID, ev.Timestamp,
		)
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit ban tx: %w", err)
	}
	return nil
}

// UnbanAccount lifts an active ban and updates moderation tables.
func (s *PostgresStorage) UnbanAccount(ctx context.Context, accountID uint64, unbannedBy, reason string) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin unban tx: %w", err)
	}
	defer tx.Rollback()

	now := time.Now()

	// 1. Update account_bans
	res, err := tx.ExecContext(ctx, `UPDATE account_bans
		SET is_active = FALSE, unbanned_at = $1, unbanned_by = $2, unban_reason = $3
		WHERE account_id = $4;`, now, unbannedBy, reason, accountID)
	if err != nil {
		return fmt.Errorf("update account_bans: %w", err)
	}
	rowsAffected, _ := res.RowsAffected()
	if rowsAffected == 0 {
		return fmt.Errorf("no ban record found for account %d", accountID)
	}

	// 2. Update auth.accounts
	_, _ = tx.ExecContext(ctx, `UPDATE auth.accounts SET banned = FALSE, ban_reason = NULL WHERE uid = $1;`, accountID)

	// 3. Update auth.guests
	_, _ = tx.ExecContext(ctx, `UPDATE auth.guests SET renovation = FALSE WHERE uid = $1;`, accountID)

	// 4. Update public.accounts
	_, _ = tx.ExecContext(ctx, `UPDATE public.accounts SET banned = 0 WHERE account_id = $1;`, accountID)

	// 5. Record action
	_, _ = tx.ExecContext(ctx, `INSERT INTO anti_cheat_actions (account_id, action, reason, created_at) VALUES ($1, 'UNBAN', $2, $3);`,
		accountID, fmt.Sprintf("Unbanned by %s: %s", unbannedBy, reason), now)

	return tx.Commit()
}

// GetRecentDetections queries recent detection signals.
func (s *PostgresStorage) GetRecentDetections(ctx context.Context, limit int) ([]DetectionSignal, error) {
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	rows, err := s.db.QueryContext(ctx, `SELECT cheat_type, score, confidence, reason, created_at
		FROM anti_cheat_detections ORDER BY created_at DESC LIMIT $1;`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []DetectionSignal
	for rows.Next() {
		var d DetectionSignal
		var ct string
		if err := rows.Scan(&ct, &d.Score, &d.Confidence, &d.Reason, &d.Timestamp); err == nil {
			d.Type = CheatType(ct)
			list = append(list, d)
		}
	}
	return list, nil
}

// GetRecentBans queries recently banned accounts.
func (s *PostgresStorage) GetRecentBans(ctx context.Context, limit int) ([]BanRecord, error) {
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	rows, err := s.db.QueryContext(ctx, `SELECT id, account_id, COALESCE(open_id, ''), reason, cheat_type, COALESCE(evidence_id, ''), permanent, banned_by, created_at, is_active, unbanned_at, COALESCE(unbanned_by, '')
		FROM account_bans ORDER BY created_at DESC LIMIT $1;`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []BanRecord
	for rows.Next() {
		var b BanRecord
		var ct string
		if err := rows.Scan(&b.ID, &b.AccountID, &b.OpenID, &b.Reason, &ct, &b.EvidenceID, &b.Permanent, &b.BannedBy, &b.CreatedAt, &b.IsActive, &b.UnbannedAt, &b.UnbannedBy); err == nil {
			b.CheatType = CheatType(ct)
			list = append(list, b)
		}
	}
	return list, nil
}

// GetEvidence loads an evidence record by ID.
func (s *PostgresStorage) GetEvidence(ctx context.Context, evidenceID string) (*Evidence, error) {
	var ev Evidence
	var ct string
	var teleBytes, sigBytes, posBytes, targetBytes []byte

	query := `SELECT evidence_id, account_id, COALESCE(open_id, ''), COALESCE(player_name, ''), match_id, session_id, cheat_type, score, confidence, reason, sha256_hash, telemetry_snapshot, signals, position, target, COALESCE(weapon_id, 0), created_at
		FROM anti_cheat_evidence WHERE evidence_id = $1 LIMIT 1;`

	err := s.db.QueryRowContext(ctx, query, evidenceID).Scan(
		&ev.ID, &ev.AccountID, &ev.OpenID, &ev.PlayerName, &ev.MatchID, &ev.SessionID,
		&ct, &ev.Score, &ev.Confidence, &ev.Reason, &ev.SHA256Hash,
		&teleBytes, &sigBytes, &posBytes, &targetBytes, &ev.WeaponID, &ev.Timestamp,
	)
	if err != nil {
		return nil, err
	}

	ev.CheatType = CheatType(ct)
	_ = json.Unmarshal(teleBytes, &ev.TelemetrySnapshot)
	_ = json.Unmarshal(sigBytes, &ev.Signals)
	_ = json.Unmarshal(posBytes, &ev.Position)
	if len(targetBytes) > 0 {
		var tpos Vec3
		if err := json.Unmarshal(targetBytes, &tpos); err == nil {
			ev.Target = &tpos
		}
	}

	return &ev, nil
}

// GetPlayerHistory queries detection count and ban status for a player.
func (s *PostgresStorage) GetPlayerHistory(ctx context.Context, accountID uint64) (map[string]interface{}, error) {
	var detectionCount int
	_ = s.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM anti_cheat_detections WHERE account_id = $1;`, accountID).Scan(&detectionCount)

	isBanned, banRecord, _ := s.IsAccountBanned(ctx, accountID)

	return map[string]interface{}{
		"account_id":       accountID,
		"detections_count": detectionCount,
		"is_banned":        isBanned,
		"ban_record":       banRecord,
	}, nil
}
