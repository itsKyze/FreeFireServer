package anticheat

import (
	"fmt"
	"math"
	"time"
)

// AimSample records an aim snapshot.
type AimSample struct {
	Timestamp time.Time
	AimDir    Vec3
	TargetPos *Vec3
	TargetID  uint32
	IsHit     bool
	HitHead   bool
}

// AimState tracks aiming metrics over time for a player.
type AimState struct {
	Samples          []AimSample
	TotalShots       int
	TotalHits        int
	TotalHeadshots   int
	ConsecutiveHeads int
	LastTargetID     uint32
	LastSwitchTime   time.Time
	SnapViolations   int
}

// NewAimState creates a new AimState.
func NewAimState() *AimState {
	return &AimState{
		Samples: make([]AimSample, 0, 50),
	}
}

// AimDetector evaluates aimbot, flick snaps, angular velocity, and target switching.
type AimDetector struct{}

// NewAimDetector creates a new AimDetector.
func NewAimDetector() *AimDetector {
	return &AimDetector{}
}

// CheckAimSnap checks for impossible angular acceleration / instant snaps between consecutive aim updates.
func (d *AimDetector) CheckAimSnap(state *AimState, currentAim Vec3, currentTime time.Time, isFiring bool) *DetectionSignal {
	if len(state.Samples) == 0 {
		state.Samples = append(state.Samples, AimSample{Timestamp: currentTime, AimDir: currentAim})
		return nil
	}

	last := state.Samples[len(state.Samples)-1]
	dt := currentTime.Sub(last.Timestamp).Seconds()
	if dt <= 0.001 || dt > 0.5 {
		// Ignore if delta time is too small or too large
		state.Samples = append(state.Samples, AimSample{Timestamp: currentTime, AimDir: currentAim})
		if len(state.Samples) > 50 {
			state.Samples = state.Samples[1:]
		}
		return nil
	}

	// Calculate angle between last.AimDir and currentAim
	dot := last.AimDir.X*currentAim.X + last.AimDir.Y*currentAim.Y + last.AimDir.Z*currentAim.Z
	// Clamp dot to [-1, 1]
	if dot > 1.0 {
		dot = 1.0
	} else if dot < -1.0 {
		dot = -1.0
	}

	angleRad := math.Acos(dot)
	angleDeg := angleRad * (180.0 / math.Pi)
	angularSpeed := angleDeg / dt // degrees per second

	state.Samples = append(state.Samples, AimSample{Timestamp: currentTime, AimDir: currentAim})
	if len(state.Samples) > 50 {
		state.Samples = state.Samples[1:]
	}

	// Impossible snap: > 120 degrees turn in < 30ms while firing directly locking on
	if isFiring && angleDeg > 90.0 && dt < 0.04 && angularSpeed > 2500.0 {
		state.SnapViolations++
		confidence := 0.85
		if state.SnapViolations > 2 {
			confidence = 0.95
		}
		return &DetectionSignal{
			Type:       CheatAimbot,
			Score:      70.0,
			Confidence: confidence,
			Reason:     fmt.Sprintf("Impossible aim flick: %.1f deg in %.3fs (%.0f deg/s)", angleDeg, dt, angularSpeed),
			Evidence: map[string]interface{}{
				"angle_deg":     angleDeg,
				"dt":            dt,
				"angular_speed": angularSpeed,
				"violations":    state.SnapViolations,
			},
			Timestamp: currentTime,
		}
	}

	return nil
}

// RecordHit registers a combat hit and checks for abnormal headshot ratios or unnatural accuracy clusters.
func (d *AimDetector) RecordHit(state *AimState, targetID uint32, isHeadshot bool, distance float64) *DetectionSignal {
	state.TotalShots++
	state.TotalHits++
	if isHeadshot {
		state.TotalHeadshots++
		state.ConsecutiveHeads++
	} else {
		state.ConsecutiveHeads = 0
	}

	now := time.Now()
	// Target switching check
	if state.LastTargetID != 0 && state.LastTargetID != targetID {
		switchDelta := now.Sub(state.LastSwitchTime).Milliseconds()
		state.LastSwitchTime = now
		if isHeadshot && switchDelta < 40 && switchDelta > 0 && distance > 25.0 {
			return &DetectionSignal{
				Type:       CheatAimbot,
				Score:      80.0,
				Confidence: 0.92,
				Reason:     fmt.Sprintf("Sub-human target acquisition switch (%dms) at %.1fm with headshot", switchDelta, distance),
				Evidence: map[string]interface{}{
					"switch_ms":    switchDelta,
					"distance":     distance,
					"target_id":    targetID,
					"prev_target":  state.LastTargetID,
					"is_headshot":  isHeadshot,
				},
				Timestamp: now,
			}
		}
	}
	state.LastTargetID = targetID

	// Statistical headshot ratio check:
	// Need at least 15 hits before statistical flagging
	if state.TotalHits >= 15 {
		headRatio := float64(state.TotalHeadshots) / float64(state.TotalHits)
		if headRatio > 0.92 && state.ConsecutiveHeads >= 8 {
			return &DetectionSignal{
				Type:       CheatAimbot,
				Score:      85.0,
				Confidence: 0.94,
				Reason:     fmt.Sprintf("Extreme headshot lock consistency: %.1f%% (%d/%d headshots, %d consecutive)", headRatio*100, state.TotalHeadshots, state.TotalHits, state.ConsecutiveHeads),
				Evidence: map[string]interface{}{
					"head_ratio":        headRatio,
					"total_hits":        state.TotalHits,
					"total_headshots":   state.TotalHeadshots,
					"consecutive_heads": state.ConsecutiveHeads,
				},
				Timestamp: now,
			}
		}
	}

	return nil
}
