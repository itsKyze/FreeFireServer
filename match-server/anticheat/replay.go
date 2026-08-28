package anticheat

import (
	"fmt"
	"time"
)

// ReplayResult holds detection analysis results generated from replaying telemetry.
type ReplayResult struct {
	TotalEntries int               `json:"total_entries"`
	Duration     time.Duration     `json:"duration"`
	Signals      []DetectionSignal `json:"signals"`
	FinalScore   float64           `json:"final_score"`
	Confidence   float64           `json:"confidence"`
	Action       ActionType        `json:"action"`
}

// Replayer executes detectors against saved historical telemetry.
type Replayer struct {
	cfg         *Config
	movementDet *MovementDetector
	teleportDet *TeleportDetector
	aimDet      *AimDetector
	combatDet   *CombatDetector
	fireDet     *FireRateDetector
}

// NewReplayer creates a Replayer.
func NewReplayer(cfg *Config) *Replayer {
	if cfg == nil {
		cfg = LoadConfig()
	}
	reg := NewTeleportRegistry()
	return &Replayer{
		cfg:         cfg,
		movementDet: NewMovementDetector(reg),
		teleportDet: NewTeleportDetector(reg),
		aimDet:      NewAimDetector(),
		combatDet:   NewCombatDetector(),
		fireDet:     NewFireRateDetector(),
	}
}

// ReplayTelemetry runs detection rules on a slice of telemetry records.
func (r *Replayer) ReplayTelemetry(accountID uint64, entries []TelemetryEntry) (*ReplayResult, error) {
	if len(entries) == 0 {
		return nil, fmt.Errorf("no telemetry entries provided")
	}

	riskState := NewPlayerRiskState(accountID, "replay-player", 0, "replay-session")
	movementState := NewMovementState()
	aimState := NewAimState()
	fireState := NewWeaponFireState()

	var detectedSignals []DetectionSignal
	startTime := entries[0].Timestamp
	var endTime time.Time

	for _, e := range entries {
		endTime = e.Timestamp

		// 1. Movement & Teleport
		if r.cfg.MovementEnabled {
			if sig := r.movementDet.CheckMovement(accountID, movementState, e.Position, e.Timestamp, false, false, false, false, false); sig != nil {
				riskState.AddSignal(*sig, r.cfg)
				detectedSignals = append(detectedSignals, *sig)
			}
		}

		// 2. Aim
		if r.cfg.AimEnabled && (e.AimDir.X != 0 || e.AimDir.Y != 0 || e.AimDir.Z != 0) {
			if sig := r.aimDet.CheckAimSnap(aimState, e.AimDir, e.Timestamp, e.Firing); sig != nil {
				riskState.AddSignal(*sig, r.cfg)
				detectedSignals = append(detectedSignals, *sig)
			}
		}

		// 3. Combat
		if e.Action == "TAKE_DAMAGE" && e.TargetPos != nil {
			if sig, _ := r.combatDet.ValidateHit(accountID, uint64(e.TargetEntityID), e.Position, *e.TargetPos, e.WeaponID, e.Damage, 0, true, true); sig != nil {
				riskState.AddSignal(*sig, r.cfg)
				detectedSignals = append(detectedSignals, *sig)
			}
		}

		// 4. Fire rate
		if e.Firing && e.WeaponID != 0 {
			if sig := r.fireDet.CheckShot(fireState, e.WeaponID, e.Timestamp, false, false); sig != nil {
				riskState.AddSignal(*sig, r.cfg)
				detectedSignals = append(detectedSignals, *sig)
			}
		}
	}

	score, conf, action := riskState.GetStatus()
	return &ReplayResult{
		TotalEntries: len(entries),
		Duration:     endTime.Sub(startTime),
		Signals:      detectedSignals,
		FinalScore:   score,
		Confidence:   conf,
		Action:       action,
	}, nil
}
