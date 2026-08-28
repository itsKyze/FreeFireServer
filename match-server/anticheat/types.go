package anticheat

import (
	"time"
)

// CheatType represents a category of detected cheat behavior.
type CheatType string

const (
	CheatSpeed           CheatType = "SPEED_HACK"
	CheatTeleport        CheatType = "TELEPORT_HACK"
	CheatAimbot          CheatType = "AIMBOT"
	CheatWallhack        CheatType = "WALLHACK"
	CheatFireRate        CheatType = "IMPOSSIBLE_FIRERATE"
	CheatInfiniteAmmo    CheatType = "INFINITE_AMMO"
	CheatCombatInvalid   CheatType = "INVALID_COMBAT"
	CheatPacketFlood     CheatType = "PACKET_FLOOD"
	CheatImpossibleState CheatType = "IMPOSSIBLE_STATE"
)

// ActionType represents an action taken against a suspicious/cheating player.
type ActionType string

const (
	ActionNormal       ActionType = "NORMAL"
	ActionMonitor      ActionType = "MONITOR"
	ActionWarning      ActionType = "WARNING"
	ActionKick         ActionType = "KICK"
	ActionPermanentBan ActionType = "PERMANENT_BAN"
	ActionJoinBlocked  ActionType = "JOIN_BLOCKED"
)

// Vec3 represents a 3D float coordinate vector.
type Vec3 struct {
	X float64 `json:"x"`
	Y float64 `json:"y"`
	Z float64 `json:"z"`
}

// Distance returns the Euclidean distance between two 3D vectors.
func (v Vec3) Distance(o Vec3) float64 {
	dx := v.X - o.X
	dy := v.Y - o.Y
	dz := v.Z - o.Z
	return (dx*dx + dy*dy + dz*dz)
}

// Distance2D returns the horizontal (X-Z) distance between two 3D vectors.
func (v Vec3) Distance2D(o Vec3) float64 {
	dx := v.X - o.X
	dz := v.Z - o.Z
	return (dx*dx + dz*dz)
}

// DetectionSignal represents an atomic detection signal emitted by any detector.
type DetectionSignal struct {
	Type       CheatType              `json:"type"`
	Score      float64                `json:"score"`      // e.g. 5.0 to 100.0
	Confidence float64                `json:"confidence"` // 0.0 to 1.0
	Reason     string                 `json:"reason"`
	Evidence   map[string]interface{} `json:"evidence,omitempty"`
	Timestamp  time.Time              `json:"timestamp"`
}

// ServerTeleport records a legitimate teleport initiated or authorized by the server.
type ServerTeleport struct {
	PlayerID  uint64    `json:"player_id"`
	From      Vec3      `json:"from"`
	To        Vec3      `json:"to"`
	Reason    string    `json:"reason"` // "respawn", "safe_zone", "portal", "round_start", "admin"
	Radius    float64   `json:"radius"`
	Timestamp time.Time `json:"timestamp"`
	ExpiresAt time.Time `json:"expires_at"`
}

// TelemetryEntry captures an in-game telemetry snapshot for a player.
type TelemetryEntry struct {
	Timestamp      time.Time `json:"ts"`
	Position       Vec3      `json:"pos"`
	Velocity       Vec3      `json:"vel"`
	AimDir         Vec3      `json:"aim"`
	Speed          float64   `json:"spd"`
	MoveState      uint8     `json:"m_state"`
	WeaponID       uint32    `json:"wep,omitempty"`
	Firing         bool      `json:"fire,omitempty"`
	Action         string    `json:"action,omitempty"`
	TargetEntityID uint32    `json:"target_ent,omitempty"`
	TargetPos      *Vec3     `json:"target_pos,omitempty"`
	Damage         uint16    `json:"dmg,omitempty"`
	PingMs         int       `json:"ping_ms,omitempty"`
}

// Evidence represents a complete forensic snapshot saved to database and sent to Discord.
type Evidence struct {
	ID                string            `json:"id"`
	AccountID         uint64            `json:"account_id"`
	OpenID            string            `json:"open_id,omitempty"`
	PlayerName        string            `json:"player_name"`
	MatchID           uint64            `json:"match_id"`
	SessionID         string            `json:"session_id"`
	CheatType         CheatType         `json:"cheat_type"`
	Score             float64           `json:"score"`
	Confidence        float64           `json:"confidence"`
	Reason            string            `json:"reason"`
	Signals           []DetectionSignal `json:"signals"`
	Position          Vec3              `json:"position"`
	Target            *Vec3             `json:"target,omitempty"`
	WeaponID          uint32            `json:"weapon_id,omitempty"`
	SHA256Hash        string            `json:"sha256_hash"`
	TelemetrySnapshot []TelemetryEntry  `json:"telemetry_snapshot"`
	Timestamp         time.Time         `json:"timestamp"`
}

// BanRecord represents a permanent or temporary ban stored in PostgreSQL.
type BanRecord struct {
	ID          int64      `json:"id"`
	AccountID   uint64     `json:"account_id"`
	OpenID      string     `json:"open_id,omitempty"`
	Reason      string     `json:"reason"`
	CheatType   CheatType  `json:"cheat_type"`
	EvidenceID  string     `json:"evidence_id,omitempty"`
	Permanent   bool       `json:"permanent"`
	BannedBy    string     `json:"banned_by"`
	CreatedAt   time.Time  `json:"created_at"`
	ExpiresAt   *time.Time `json:"expires_at,omitempty"`
	IsActive    bool       `json:"is_active"`
	UnbannedAt  *time.Time `json:"unbanned_at,omitempty"`
	UnbannedBy  string     `json:"unbanned_by,omitempty"`
	UnbanReason string     `json:"unban_reason,omitempty"`
}

// AuditAction represents an audit log entry recorded for administrative or automated actions.
type AuditAction struct {
	ID         int64      `json:"id"`
	AccountID  uint64     `json:"account_id"`
	MatchID    uint64     `json:"match_id,omitempty"`
	Action     ActionType `json:"action"`
	Reason     string     `json:"reason,omitempty"`
	Score      float64    `json:"score,omitempty"`
	Confidence float64    `json:"confidence,omitempty"`
	CreatedAt  time.Time  `json:"created_at"`
}
