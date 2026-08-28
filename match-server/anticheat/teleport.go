package anticheat

import (
	"fmt"
	"math"
	"sync"
	"time"
)

// TeleportRegistry manages server-authoritative teleport whitelisting.
type TeleportRegistry struct {
	mu        sync.RWMutex
	teleports map[uint64][]ServerTeleport // playerID -> list of active server teleports
}

// NewTeleportRegistry initializes a new TeleportRegistry.
func NewTeleportRegistry() *TeleportRegistry {
	return &TeleportRegistry{
		teleports: make(map[uint64][]ServerTeleport),
	}
}

// RegisterTeleport records an expected server teleport for a player.
func (r *TeleportRegistry) RegisterTeleport(playerID uint64, from, to Vec3, reason string, radius float64, ttl time.Duration) {
	r.mu.Lock()
	defer r.mu.Unlock()

	now := time.Now()
	if radius <= 0 {
		radius = 15.0 // Default tolerance radius in meters
	}
	if ttl <= 0 {
		ttl = 4 * time.Second
	}

	st := ServerTeleport{
		PlayerID:  playerID,
		From:      from,
		To:        to,
		Reason:    reason,
		Radius:    radius,
		Timestamp: now,
		ExpiresAt: now.Add(ttl),
	}

	r.teleports[playerID] = append(r.teleports[playerID], st)
}

// IsWhitelisted checks whether a displacement between `from` and `to` matches a registered server teleport.
func (r *TeleportRegistry) IsWhitelisted(playerID uint64, to Vec3) (bool, string) {
	r.mu.Lock()
	defer r.mu.Unlock()

	now := time.Now()
	list, exists := r.teleports[playerID]
	if !exists || len(list) == 0 {
		return false, ""
	}

	var valid []ServerTeleport
	matched := false
	matchReason := ""

	for _, st := range list {
		if now.After(st.ExpiresAt) {
			continue // expired
		}
		valid = append(valid, st)

		dist := math.Sqrt(st.To.Distance(to))
		if dist <= st.Radius {
			matched = true
			matchReason = st.Reason
		}
	}

	r.teleports[playerID] = valid
	return matched, matchReason
}

// HasActiveServerTeleport checks if the player is within an active server-authorized movement/teleport window.
func (r *TeleportRegistry) HasActiveServerTeleport(playerID uint64) (bool, string) {
	r.mu.Lock()
	defer r.mu.Unlock()

	now := time.Now()
	list, exists := r.teleports[playerID]
	if !exists || len(list) == 0 {
		return false, ""
	}

	var valid []ServerTeleport
	activeReason := ""
	for _, st := range list {
		if now.Before(st.ExpiresAt) {
			valid = append(valid, st)
			activeReason = st.Reason
		}
	}
	r.teleports[playerID] = valid
	return len(valid) > 0, activeReason
}

// Clear removes all registered teleports for a player.
func (r *TeleportRegistry) Clear(playerID uint64) {
	r.mu.Lock()
	defer r.mu.Unlock()
	delete(r.teleports, playerID)
}

// TeleportDetector detects unauthorized large instantaneous position jumps.
type TeleportDetector struct {
	registry *TeleportRegistry
}

// NewTeleportDetector creates a TeleportDetector with the given registry.
func NewTeleportDetector(reg *TeleportRegistry) *TeleportDetector {
	return &TeleportDetector{
		registry: reg,
	}
}

// CheckTeleport analyzes movement between two consecutive position samples.
func (d *TeleportDetector) CheckTeleport(playerID uint64, prevPos, currentPos Vec3, dt time.Duration, isParachuting, onZipline, inVehicle bool) *DetectionSignal {
	if prevPos.X == 0 && prevPos.Y == 0 && prevPos.Z == 0 {
		return nil // Initial position spawn
	}

	dist := math.Sqrt(prevPos.Distance(currentPos))
	dtSeconds := dt.Seconds()
	if dtSeconds <= 0 {
		dtSeconds = 0.033 // Fallback 30Hz frame
	}

	// Calculate velocity
	velocity := dist / dtSeconds

	// Ignore if whitelisted by server teleport or during active server movement window
	if isWhite, _ := d.registry.IsWhitelisted(playerID, currentPos); isWhite {
		return nil
	}
	if hasActive, _ := d.registry.HasActiveServerTeleport(playerID); hasActive {
		return nil
	}

	// Contextual exemptions:
	if isParachuting {
		// Parachuting has legitimate fast drops & skydive speeds
		if velocity < 120.0 && dist < 150.0 {
			return nil
		}
	}

	if onZipline {
		// Ziplines move at ~20-25 m/s
		if velocity < 35.0 && dist < 40.0 {
			return nil
		}
	}

	if inVehicle {
		// Vehicles travel up to ~30-35 m/s
		if velocity < 45.0 && dist < 50.0 {
			return nil
		}
	}

	// Teleport thresholds:
	// 1. Instant jump over 35m in < 300ms without server authorization
	if dist > 35.0 && dtSeconds < 0.3 {
		confidence := 0.95
		score := 85.0
		if dist > 80.0 {
			confidence = 0.99
			score = 100.0
		}
		return &DetectionSignal{
			Type:       CheatTeleport,
			Score:      score,
			Confidence: confidence,
			Reason:     fmt.Sprintf("Impossible teleport jump: %.1fm in %.3fs (speed: %.1fm/s)", dist, dtSeconds, velocity),
			Evidence: map[string]interface{}{
				"from_x":   prevPos.X,
				"from_y":   prevPos.Y,
				"from_z":   prevPos.Z,
				"to_x":     currentPos.X,
				"to_y":     currentPos.Y,
				"to_z":     currentPos.Z,
				"distance": dist,
				"dt":       dtSeconds,
				"velocity": velocity,
			},
			Timestamp: time.Now(),
		}
	}

	// 2. Medium distance jump (> 25m in < 100ms)
	if dist > 25.0 && dtSeconds < 0.1 {
		return &DetectionSignal{
			Type:       CheatTeleport,
			Score:      75.0,
			Confidence: 0.90,
			Reason:     fmt.Sprintf("Micro-teleport detected: %.1fm in %.3fs (speed: %.1fm/s)", dist, dtSeconds, velocity),
			Evidence: map[string]interface{}{
				"distance": dist,
				"dt":       dtSeconds,
				"velocity": velocity,
			},
			Timestamp: time.Now(),
		}
	}

	return nil
}
