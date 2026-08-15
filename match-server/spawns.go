package main

import (
	"math"
	"math/rand"
	"time"

	"libmadoka/match-server/message"
)

// Contra Squad spawn arenas. Each "city" has TWO gate fences on opposite sides of
// that location; the two teams spawn at the SAME city but at DIFFERENT fences, so
// they start apart and facing each other. Positions are Unity world-space meters,
// dumped live from the QualityObject fence transforms via LibTool — see
// protocol/contra_squad_fences_positions.txt (Fence0 = "<city> #1", Fence1 = "#2").
// Fence rotations were not mapped, so each team's facing is DERIVED here: point the
// horizontal vector from your fence toward the opposing fence.
//
// ============================ ROUND SYSTEM TODO ============================
// The CS round loop is NOT implemented yet. The user wants a NEW random city
// picked at the start of EVERY round (not only at match start). When the round
// system lands:
//   1. Call pickArena() again at each round start.
//   2. Reposition BOTH teams to the new city's fences. Mid-match the players
//      already exist, so cmd 101 (join-only spawn) no longer applies — use the
//      JIIKBLKJCKM teleport lever (message.ForceTeleport, cmd 145) instead. Note
//      it must be STREAMED briefly to hold the autonomous local player, or sent
//      during a respawn/frozen state — see [[cs-spawn-teleport-timer]].
//   3. In a real multi-client match, pick ONE arena per round on the SERVER and
//      give every player that same city (this file currently picks per-join,
//      which is fine for the single-player test but would desync real teams).
// ==========================================================================

type csArena struct {
	City   string
	ZoneID uint16
	Fence0 message.Vec3 // faction 0 (left) gate
	Fence1 message.Vec3 // faction 1 (right) gate
}

func v(x, y, z float64) message.Vec3 { return message.Vec3{X: x, Y: y, Z: z} }

// csArenas: 12 cities, each a pair of opposing gate fences (world meters).
// X and Z are the REAL measured fence positions from contra_squad_fences_positions.txt
// (dumped live from the QualityObject fence transforms in-game).
// Y = real fence Y + 2.0 (player standing height offset) so the player spawns
// on the ground surface instead of inside the fence collider.
// Minimum floor is Y=2.0 for any gate that sits at or below ground (hangar/clock tower).
var csArenas = []csArena{
	{"factory", 0, v(366.6, 17.9, -261.5), v(477.7, 17.9, -250.6)},    // fence Y=15.9 +2
	{"clock tower", 1, v(158.8, 2.4, -148.4), v(295.3, 4.5, -85.6)},   // fence Y=0.4/2.5 +2
	{"observatory", 2, v(-146.4, 32.0, 320.5), v(-122.3, 29.4, 408.8)}, // fence Y=30.0/27.4 +2
	{"katulistiwa", 3, v(131.0, 4.1, 415.6), v(197.8, 3.4, 278.6)},    // fence Y=2.1/1.4 +2
	{"shipyard", 4, v(306.0, 11.7, 769.7), v(420.8, 11.6, 704.9)},      // fence Y=9.7/9.6 +2
	{"mars electric", 5, v(565.5, 26.7, -560.1), v(467.1, 26.7, -508.5)}, // fence Y=24.7 +2
	{"pochinok", 6, v(659.5, 27.1, -227.0), v(645.6, 27.1, -335.4)},    // fence Y=25.1 +2
	{"sentosa", 7, v(1188.6, 7.6, -376.0), v(1162.8, 8.0, -482.0)},     // fence Y=5.6/6.0 +2
	{"cape town", 8, v(1228.0, 2.2, 116.3), v(1336.4, 2.2, 128.0)},     // fence Y=0.2 +2
	{"mill", 9, v(909.9, 51.1, 450.5), v(906.9, 49.3, 546.4)},          // fence Y=49.1/47.3 +2
	{"hangar", 10, v(-33.8, 2.0, 39.7), v(43.8, 2.0, 121.0)},           // fence Y=-0.3/-0.4 → floor 2.0
	{"riverside", 11, v(601.9, 16.2, 494.5), v(509.6, 16.2, 494.5)},    // fence Y=14.2 +2
}

// trainingSpawns lists candidate Alpha Island Training Ground spawn positions.
// These cover the main shooting-range platform area of the SCENE_PVP_ALPHAISLAND scene
// (Unity world-space meters). The active index is controlled by trainingSpawnIdx so
// the operator can cycle positions by incrementing it and redeploying until the
// correct land-based coordinate is confirmed.
//
// CALIBRATION: Alpha Island (SCENE_PVP_ALPHAISLAND) spawn candidates.
// The training island is ~1km square; the shooting-range floor is the tall building
// in the north-east quadrant. Y values below are the measured PLATFORM HEIGHTS
// (not sea level). Use MATCH_SPAWN="x,y,z" env var to test without recompiling.
//
//	0 → (250, 22.0, 250)  – island centre / open area (safe fallback)
//	1 → (200, 22.0, 180)  – south entrance
//	2 → (300, 22.0, 320)  – north range building entrance
//	3 → (150, 22.0, 250)  – west side
//	4 → (350, 22.0, 200)  – east range row
const trainingSpawnIdx = 0 // ← change this (0-4) to calibrate

var trainingSpawns = []struct{ pos, face message.Vec3 }{
	{v(250.0, 22.0, 250.0), v(0, 0, 1)},  // 0 — island centre
	{v(200.0, 22.0, 180.0), v(0, 0, 1)},  // 1 — south entrance
	{v(300.0, 22.0, 320.0), v(0, 0, -1)}, // 2 — north range building
	{v(150.0, 22.0, 250.0), v(1, 0, 0)},  // 3 — west side
	{v(350.0, 22.0, 200.0), v(-1, 0, 0)}, // 4 — east range row
}

var spawnRand = rand.New(rand.NewSource(time.Now().UnixNano()))

func allArenas() []csArena { return csArenas } // returns the full list of spawn arenas (for testing / debug)

// nextArena selects a CS spawn city that has NOT been used yet this match, marks it used, and returns
// it. Once every city has been used it clears the set and starts over — so arenas never repeat until the
// whole 12-city pool is exhausted (and a match is at most maxRound=7 rounds, well under 12, so within a
// single match the arena never repeats). Keyed off the shared m.arenasUsed, so both the match-start spawn
// and every round transition draw from the same "already used" set — the old pickArena() ignored it,
// which is why rounds could land on a city already played.
func (m *Match) nextArena() csArena {
	if m.arenasUsed == nil {
		m.arenasUsed = make(map[csArena]bool)
	}
	var available []csArena
	for _, a := range csArenas {
		if !m.arenasUsed[a] {
			available = append(available, a)
		}
	}
	if len(available) == 0 { // whole pool used — reset and reuse all
		clear(m.arenasUsed)
		available = append(available, csArenas...)
	}
	a := available[spawnRand.Intn(len(available))]
	m.arenasUsed[a] = true
	return a
}

// spawnFor returns the (position, facing) for a faction in this arena: faction 0
// spawns at Fence0, faction 1 at Fence1, each facing the opposing fence.
func (a csArena) spawnFor(faction byte) (pos, face message.Vec3) {
	if faction == 1 {
		return a.Fence1, faceToward(a.Fence1, a.Fence0)
	}
	return a.Fence0, faceToward(a.Fence0, a.Fence1)
}

// center returns the midpoint of the two gates — the arena's play-area centre, used
// as the SafeZone circle centre.
func (a csArena) center() message.Vec3 {
	return message.Vec3{
		X: (a.Fence0.X + a.Fence1.X) / 2,
		Y: (a.Fence0.Y + a.Fence1.Y) / 2,
		Z: (a.Fence0.Z + a.Fence1.Z) / 2,
	}
}

// gateSpan returns the horizontal distance between the two gate fences — the scale of
// the play area, used to size the SafeZone radius.
func (a csArena) gateSpan() float64 {
	return math.Hypot(a.Fence1.X-a.Fence0.X, a.Fence1.Z-a.Fence0.Z)
}

// faceToward returns the horizontal unit vector from `from` toward `to` (y=0).
func faceToward(from, to message.Vec3) message.Vec3 {
	dx, dz := to.X-from.X, to.Z-from.Z
	d := math.Hypot(dx, dz)
	if d == 0 {
		return message.Vec3{X: 0, Y: 0, Z: 1}
	}
	return message.Vec3{X: dx / d, Y: 0, Z: dz / d}
}
