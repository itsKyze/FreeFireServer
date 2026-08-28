package anticheat

import (
	"fmt"
	"math"
	"time"
)

// ObstacleBox represents a simplified bounding box for obstacle tracking.
type ObstacleBox struct {
	Min Vec3
	Max Vec3
}

// WallhackDetector evaluates suspicious line-of-sight tracking and behind-wall hit patterns deterministically.
type WallhackDetector struct {
	obstacles []ObstacleBox
}

// NewWallhackDetector initializes a deterministic wallhack detector.
func NewWallhackDetector() *WallhackDetector {
	return &WallhackDetector{
		obstacles: []ObstacleBox{
			// Key Training / CS map standard obstacle boundaries
			{Min: Vec3{X: 55.0, Y: 0.0, Z: 5.0}, Max: Vec3{X: 72.0, Y: 20.0, Z: 8.0}},
			{Min: Vec3{X: 55.0, Y: 0.0, Z: 24.0}, Max: Vec3{X: 72.0, Y: 20.0, Z: 27.0}},
		},
	}
}

// IntersectsSegment checks whether a 3D ray segment between p1 and p2 intersects an axis-aligned bounding box.
func intersectsBox(p1, p2 Vec3, box ObstacleBox) bool {
	tmin := (box.Min.X - p1.X) / (p2.X - p1.X + 1e-9)
	tmax := (box.Max.X - p1.X) / (p2.X - p1.X + 1e-9)
	if tmin > tmax {
		tmin, tmax = tmax, tmin
	}

	tymin := (box.Min.Y - p1.Y) / (p2.Y - p1.Y + 1e-9)
	tymax := (box.Max.Y - p1.Y) / (p2.Y - p1.Y + 1e-9)
	if tymin > tymax {
		tymin, tymax = tymax, tymin
	}

	if (tmin > tymax) || (tymin > tmax) {
		return false
	}

	if tymin > tmin {
		tmin = tymin
	}
	if tymax < tmax {
		tmax = tymax
	}

	tzmin := (box.Min.Z - p1.Z) / (p2.Z - p1.Z + 1e-9)
	tzmax := (box.Max.Z - p1.Z) / (p2.Z - p1.Z + 1e-9)
	if tzmin > tzmax {
		tzmin, tzmax = tzmax, tzmin
	}

	if (tmin > tzmax) || (tzmin > tmax) {
		return false
	}

	if tzmin > tmin {
		tmin = tzmin
	}
	if tzmax < tmax {
		tmax = tzmax
	}

	return tmin >= 0.0 && tmin <= 1.0
}

// CheckLineOfSight checks if a shot between attacker and victim passed through solid obstacles.
func (d *WallhackDetector) CheckLineOfSight(attackerPos, victimPos Vec3, weaponID uint32, wallbangCount *int) *DetectionSignal {
	// Melee or grenades bypass solid line of sight
	if weaponID == 0 || weaponID == 1 || weaponID == 160 || weaponID == 161 {
		return nil
	}

	blocked := false
	for _, box := range d.obstacles {
		if intersectsBox(attackerPos, victimPos, box) {
			blocked = true
			break
		}
	}

	if blocked {
		*wallbangCount++
		if *wallbangCount >= 3 {
			dist := math.Sqrt(attackerPos.Distance(victimPos))
			return &DetectionSignal{
				Type:       CheatWallhack,
				Score:      80.0,
				Confidence: 0.90,
				Reason:     fmt.Sprintf("Repeated hit through solid geometry without line-of-sight (%d hits, dist: %.1fm)", *wallbangCount, dist),
				Evidence: map[string]interface{}{
					"hits_through_wall": *wallbangCount,
					"distance":          dist,
					"attacker_pos":      attackerPos,
					"victim_pos":        victimPos,
				},
				Timestamp: time.Now(),
			}
		}
	}

	return nil
}
