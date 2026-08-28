package anticheat

import (
	"fmt"
	"math"
	"time"
)

// MovementState holds rolling movement statistics for a player.
type MovementState struct {
	LastPos           Vec3
	LastTime          time.Time
	RollingSpeeds     []float64
	LastSpeed         float64
	SustainedSpeedSec float64
	LastViolationTime time.Time
	ViolationCount    int
	HighestY          float64
}

// NewMovementState initializes a fresh movement state.
func NewMovementState() *MovementState {
	return &MovementState{
		RollingSpeeds: make([]float64, 0, 30),
	}
}

// MovementDetector evaluates velocity, acceleration, fly, and impossible movement state transitions.
type MovementDetector struct {
	teleportReg *TeleportRegistry
}

// NewMovementDetector creates a new MovementDetector.
func NewMovementDetector(reg *TeleportRegistry) *MovementDetector {
	return &MovementDetector{
		teleportReg: reg,
	}
}

// CheckMovement evaluates movement delta, speed, acceleration, and state.
func (d *MovementDetector) CheckMovement(playerID uint64, state *MovementState, currentPos Vec3, currentTime time.Time, isParachuting, onZipline, inVehicle, isKnocked, isDead bool) *DetectionSignal {
	if state.LastPos.X == 0 && state.LastPos.Y == 0 && state.LastPos.Z == 0 {
		state.LastPos = currentPos
		state.LastTime = currentTime
		state.HighestY = currentPos.Y
		return nil
	}

	dt := currentTime.Sub(state.LastTime).Seconds()
	if dt <= 0.001 {
		// Burst / duplicate packet arrival: skip division by zero
		return nil
	}

	// 1. Check movement while dead or knocked
	if isDead || isKnocked {
		dist := math.Sqrt(state.LastPos.Distance2D(currentPos))
		if dist > 3.0 && dt < 1.0 {
			if isWhite, _ := d.teleportReg.IsWhitelisted(playerID, currentPos); !isWhite {
				return &DetectionSignal{
					Type:       CheatImpossibleState,
					Score:      60.0,
					Confidence: 0.92,
					Reason:     fmt.Sprintf("Significant movement (%.1fm) while knocked/dead", dist),
					Evidence: map[string]interface{}{
						"distance":  dist,
						"is_dead":   isDead,
						"is_knock":  isKnocked,
						"player_id": playerID,
					},
					Timestamp: currentTime,
				}
			}
		}
	}

	// Calculate horizontal and 3D velocity
	dist2D := math.Sqrt(state.LastPos.Distance2D(currentPos))
	dist3D := math.Sqrt(state.LastPos.Distance(currentPos))
	speed2D := dist2D / dt
	speed3D := dist3D / dt

	// Update rolling speeds
	state.RollingSpeeds = append(state.RollingSpeeds, speed2D)
	if len(state.RollingSpeeds) > 20 {
		state.RollingSpeeds = state.RollingSpeeds[1:]
	}

	// Calculate rolling average
	var sum float64
	for _, s := range state.RollingSpeeds {
		sum += s
	}
	avgSpeed := sum / float64(len(state.RollingSpeeds))

	// Acceleration check
	acceleration := 0.0
	if state.LastSpeed > 0 {
		acceleration = (speed2D - state.LastSpeed) / dt
	}

	state.LastSpeed = speed2D
	state.LastPos = currentPos
	state.LastTime = currentTime

	// Exemption checks
	if isParachuting || onZipline || inVehicle {
		state.SustainedSpeedSec = 0
		return nil
	}

	if isWhite, _ := d.teleportReg.IsWhitelisted(playerID, currentPos); isWhite {
		state.SustainedSpeedSec = 0
		state.RollingSpeeds = nil
		return nil
	}

	if hasActive, _ := d.teleportReg.HasActiveServerTeleport(playerID); hasActive {
		state.SustainedSpeedSec = 0
		state.RollingSpeeds = nil
		return nil
	}

	// Long packet arrival pause (e.g. map load, lag spike, or UI freeze)
	if dt > 1.5 {
		state.SustainedSpeedSec = 0
		state.RollingSpeeds = nil
		return nil
	}

	// Max sprint speed in Free Fire on foot (including character skills like Kelly/Alok) is ~8.5 m/s
	// Max burst with jump/slide is ~11.0 m/s
	const maxNormalSpeed = 9.5
	const sprintSpikeTolerance = 13.0
	const extremeSpeedLimit = 22.0

	// 2. Extreme instantaneous speed (> 22 m/s on foot)
	if speed2D > extremeSpeedLimit && dist2D > 10.0 {
		return &DetectionSignal{
			Type:       CheatSpeed,
			Score:      80.0,
			Confidence: 0.95,
			Reason:     fmt.Sprintf("Extreme speed hack: %.1f m/s (max normal: %.1f m/s)", speed2D, maxNormalSpeed),
			Evidence: map[string]interface{}{
				"speed_2d":     speed2D,
				"avg_speed":    avgSpeed,
				"distance":     dist2D,
				"dt":           dt,
				"acceleration": acceleration,
			},
			Timestamp: currentTime,
		}
	}

	// 3. Sustained impossible speed (> 13 m/s for > 1.5 seconds)
	if speed2D > sprintSpikeTolerance {
		state.SustainedSpeedSec += dt
		if state.SustainedSpeedSec >= 1.5 && len(state.RollingSpeeds) >= 10 && avgSpeed > sprintSpikeTolerance {
			state.ViolationCount++
			confidence := 0.85
			if state.SustainedSpeedSec >= 3.0 || state.ViolationCount > 2 {
				confidence = 0.98
			}
			return &DetectionSignal{
				Type:       CheatSpeed,
				Score:      75.0,
				Confidence: confidence,
				Reason:     fmt.Sprintf("Sustained speed hack: avg %.1f m/s over %.1fs", avgSpeed, state.SustainedSpeedSec),
				Evidence: map[string]interface{}{
					"sustained_sec": state.SustainedSpeedSec,
					"avg_speed":     avgSpeed,
					"violations":    state.ViolationCount,
				},
				Timestamp: currentTime,
			}
		}
	} else {
		// Decay sustained timer
		state.SustainedSpeedSec = math.Max(0, state.SustainedSpeedSec-(dt*2.0))
	}

	// 4. Abnormal vertical / Fly hack check (moving horizontally high in the air without parachute/zipline)
	if currentPos.Y > 45.0 && speed3D > 12.0 && !isParachuting && !onZipline {
		return &DetectionSignal{
			Type:       CheatSpeed,
			Score:      70.0,
			Confidence: 0.88,
			Reason:     fmt.Sprintf("Abnormal airborne horizontal movement at Y=%.1fm (speed: %.1f m/s)", currentPos.Y, speed3D),
			Evidence: map[string]interface{}{
				"pos_y":    currentPos.Y,
				"speed_3d": speed3D,
			},
			Timestamp: currentTime,
		}
	}

	return nil
}
