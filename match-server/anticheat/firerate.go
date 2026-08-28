package anticheat

import (
	"fmt"
	"time"
)

// WeaponFireState tracks shot timestamps and reload status for a player's weapons.
type WeaponFireState struct {
	LastShotTimes   map[uint32]time.Time // weaponID -> last shot time
	ShotIntervals   []int64              // in milliseconds
	ReloadStartTime time.Time
	IsReloading     bool
	ShotsFired      int
}

// NewWeaponFireState creates a new WeaponFireState.
func NewWeaponFireState() *WeaponFireState {
	return &WeaponFireState{
		LastShotTimes: make(map[uint32]time.Time),
		ShotIntervals: make([]int64, 0, 30),
	}
}

// FireRateDetector checks for rapid fire / no cooldown / shooting during reload / infinite ammo exploits.
type FireRateDetector struct{}

// NewFireRateDetector creates a FireRateDetector.
func NewFireRateDetector() *FireRateDetector {
	return &FireRateDetector{}
}

// minShotIntervalMs returns the minimum theoretical milliseconds between consecutive shots for a weapon.
func minShotIntervalMs(weaponID uint32) int64 {
	switch weaponID {
	case 11, 12: // Snipers (AWM, Kar98k): ~1.2s - 1.5s
		return 800
	case 9, 10: // Shotguns (M1887, SPAS12): ~0.35s - 0.6s
		return 250
	case 23: // M14 DMR: ~220ms
		return 150
	case 2, 3, 4, 5, 22: // ARs (AK, M4A1, SCAR): ~100ms - 130ms
		return 65
	case 6, 7, 21: // Fast SMGs (MP40, Vector): ~65ms - 75ms
		return 45
	default:
		return 40 // Default universal safety floor
	}
}

// CheckShot validates a shot event for fire rate and reload timing.
func (d *FireRateDetector) CheckShot(state *WeaponFireState, weaponID uint32, currentTime time.Time, isKnocked, isDead bool) *DetectionSignal {
	// 1. Shooting while knocked or dead
	if isKnocked || isDead {
		return &DetectionSignal{
			Type:       CheatFireRate,
			Score:      80.0,
			Confidence: 0.95,
			Reason:     fmt.Sprintf("Weapon fire attempt while knocked/dead (weapon: %d)", weaponID),
			Evidence: map[string]interface{}{
				"weapon_id":  weaponID,
				"is_knocked": isKnocked,
				"is_dead":    isDead,
			},
			Timestamp: currentTime,
		}
	}

	// 2. Shooting during active reload channel (unless cancelled)
	if state.IsReloading && currentTime.Sub(state.ReloadStartTime) < 400*time.Millisecond {
		return &DetectionSignal{
			Type:       CheatFireRate,
			Score:      60.0,
			Confidence: 0.85,
			Reason:     fmt.Sprintf("Instant fire during active reload (weapon: %d)", weaponID),
			Evidence: map[string]interface{}{
				"weapon_id": weaponID,
				"reload_dt": currentTime.Sub(state.ReloadStartTime).Milliseconds(),
			},
			Timestamp: currentTime,
		}
	}

	lastShot, exists := state.LastShotTimes[weaponID]
	state.LastShotTimes[weaponID] = currentTime
	state.ShotsFired++

	if !exists || lastShot.IsZero() {
		return nil
	}

	intervalMs := currentTime.Sub(lastShot).Milliseconds()
	if intervalMs <= 0 {
		intervalMs = 1
	}

	state.ShotIntervals = append(state.ShotIntervals, intervalMs)
	if len(state.ShotIntervals) > 30 {
		state.ShotIntervals = state.ShotIntervals[1:]
	}

	minAllowed := minShotIntervalMs(weaponID)

	// Rapid fire violation
	if intervalMs < minAllowed {
		confidence := 0.85
		score := 70.0
		if intervalMs < minAllowed/2 {
			confidence = 0.96
			score = 90.0
		}
		return &DetectionSignal{
			Type:       CheatFireRate,
			Score:      score,
			Confidence: confidence,
			Reason:     fmt.Sprintf("Impossible fire rate on weapon %d: interval %dms (minimum allowed: %dms)", weaponID, intervalMs, minAllowed),
			Evidence: map[string]interface{}{
				"weapon_id":   weaponID,
				"interval_ms": intervalMs,
				"min_allowed": minAllowed,
			},
			Timestamp: currentTime,
		}
	}

	return nil
}

// OnReloadStart registers reload start.
func (d *FireRateDetector) OnReloadStart(state *WeaponFireState, currentTime time.Time) {
	state.IsReloading = true
	state.ReloadStartTime = currentTime
}

// OnReloadFinish registers reload finish.
func (d *FireRateDetector) OnReloadFinish(state *WeaponFireState) {
	state.IsReloading = false
}
