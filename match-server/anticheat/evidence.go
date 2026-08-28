package anticheat

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"time"
)

// EvidenceManager packages and signs detection evidence with SHA-256.
type EvidenceManager struct{}

// NewEvidenceManager creates an EvidenceManager.
func NewEvidenceManager() *EvidenceManager {
	return &EvidenceManager{}
}

// BuildEvidence creates a complete Evidence struct from telemetry snapshots and detection signals.
func (em *EvidenceManager) BuildEvidence(accountID uint64, openID, playerName string, matchID uint64, sessionID string, cheatType CheatType, score, confidence float64, reason string, signals []DetectionSignal, currentPos Vec3, targetPos *Vec3, weaponID uint32, telemetryWindow []TelemetryEntry) (*Evidence, error) {
	now := time.Now()
	evidenceID := fmt.Sprintf("EVD-%d-%d-%d", accountID, matchID, now.UnixNano())

	ev := &Evidence{
		ID:                evidenceID,
		AccountID:         accountID,
		OpenID:            openID,
		PlayerName:        playerName,
		MatchID:           matchID,
		SessionID:         sessionID,
		CheatType:         cheatType,
		Score:             score,
		Confidence:        confidence,
		Reason:            reason,
		Signals:           signals,
		Position:          currentPos,
		Target:            targetPos,
		WeaponID:          weaponID,
		TelemetrySnapshot: telemetryWindow,
		Timestamp:         now,
	}

	// Calculate SHA-256 hash of the evidence content
	rawBytes, err := json.Marshal(ev)
	if err != nil {
		return nil, fmt.Errorf("marshal evidence for hash: %w", err)
	}

	hasher := sha256.New()
	hasher.Write(rawBytes)
	ev.SHA256Hash = hex.EncodeToString(hasher.Sum(nil))

	return ev, nil
}
