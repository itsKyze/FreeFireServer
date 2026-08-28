package anticheat

import (
	"fmt"
	"math"
	"time"
)

// CombatDetector validates hit events, damage magnitudes, weapon ranges, and life states.
type CombatDetector struct{}

// NewCombatDetector creates a new CombatDetector.
func NewCombatDetector() *CombatDetector {
	return &CombatDetector{}
}

// ValidateHit validates a cmd 106 (RUDP_TAKE_DAMAGE) event.
func (d *CombatDetector) ValidateHit(attackerID, victimID uint64, attackerPos, victimPos Vec3, weaponID uint32, reportedDamage uint16, bodyPart uint8, isAttackerAlive, isVictimAlive bool) (*DetectionSignal, uint16) {
	now := time.Now()

	// 1. Check if attacker is dead
	if !isAttackerAlive {
		return &DetectionSignal{
			Type:       CheatCombatInvalid,
			Score:      65.0,
			Confidence: 0.90,
			Reason:     fmt.Sprintf("Attacker (id=%d) attempted to deal damage while dead", attackerID),
			Evidence: map[string]interface{}{
				"attacker_id": attackerID,
				"victim_id":   victimID,
				"damage":      reportedDamage,
			},
			Timestamp: now,
		}, 0
	}

	// 2. Check distance between attacker and victim
	dist := math.Sqrt(attackerPos.Distance(victimPos))

	// Max range check per weapon class
	maxAllowedDistance := 500.0 // Default maximum world combat distance
	switch weaponID {
	case 0, 1: // Fists / Melee
		maxAllowedDistance = 6.0
	case 8, 9, 10: // Shotguns / Pistols (Short range)
		maxAllowedDistance = 120.0
	case 6, 7, 20, 21: // SMGs
		maxAllowedDistance = 180.0
	case 2, 3, 4, 5, 22, 23: // ARs / DMRs
		maxAllowedDistance = 350.0
	case 11, 12: // Snipers (AWM, Kar98k)
		maxAllowedDistance = 600.0
	}

	if dist > maxAllowedDistance {
		return &DetectionSignal{
			Type:       CheatCombatInvalid,
			Score:      75.0,
			Confidence: 0.94,
			Reason:     fmt.Sprintf("Weapon range violation: weapon %d hit at %.1fm (max allowed: %.1fm)", weaponID, dist, maxAllowedDistance),
			Evidence: map[string]interface{}{
				"weapon_id":    weaponID,
				"distance":     dist,
				"max_allowed":  maxAllowedDistance,
				"attacker_pos": attackerPos,
				"victim_pos":   victimPos,
			},
			Timestamp: now,
		}, 0
	}

	// 3. Impossible damage value validation
	// Maximum single shot damage in Free Fire (AWM Headshot) is ~300-330 HP.
	// Reported damage above 450 is impossible.
	if reportedDamage > 450 {
		return &DetectionSignal{
			Type:       CheatCombatInvalid,
			Score:      90.0,
			Confidence: 0.99,
			Reason:     fmt.Sprintf("Impossible single-hit damage magnitude: %d HP (max possible: 450 HP)", reportedDamage),
			Evidence: map[string]interface{}{
				"reported_dmg": reportedDamage,
				"weapon_id":    weaponID,
				"body_part":    bodyPart,
			},
			Timestamp: now,
		}, 0 // Nullify damage
	}

	return nil, reportedDamage
}
