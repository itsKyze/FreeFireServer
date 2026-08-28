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

// ──────────────────────────────────────────────────────────────────────────────
// Special / non-CS arenas (single-point spawn; spawnFor returns the SAME pos for
// both factions with a fixed +Z facing). These are NOT in the CS rotation pool.
// ──────────────────────────────────────────────────────────────────────────────

// trainingArena is the AlphaIsland Training Ground spawn (MapID=7 / GameMode=23).
// Extracted from PVP_AlphaIsland.unity: Armory Hall ground transform.
// The player spawns at the weapon-rack hall centre facing the racks (+Z).
var trainingArena = csArena{
	City:   "training",
	ZoneID: 0,
	Fence0: v(63.25, 11.51, 16.43), // Armory Hall centre (solid floor confirmed)
	Fence1: v(63.25, 11.51, 16.43),
}

// waitingIslandArena is the Battle Royale pre-drop Waiting Island spawn.
// Extracted from PVP_WaitingIsland.unity: central stage floor (Hur_Ground_06_b).
var waitingIslandArena = csArena{
	City:   "waiting_island",
	ZoneID: 0,
	Fence0: v(7.02, 23.80, 0.14), // Waiting Island stage centre
	Fence1: v(7.02, 23.80, 0.14),
}

// socialIslandArena is the Social / Friendship Island spawn (MapID=7 / Social Area).
// Solid ground transform in Social Plaza.
var socialIslandArena = csArena{
	City:   "social_island",
	ZoneID: 0,
	Fence0: v(58.62, 11.22, -15.03), // Friendship Island Plaza ground
	Fence1: v(58.62, 11.22, -15.03),
}

// snowTrainingArena is the Snow Training arena spawn.
var snowTrainingArena = csArena{
	City:   "snow_training",
	ZoneID: 0,
	Fence0: v(120.0, 15.0, -80.0), // Snow Training main lodge
	Fence1: v(120.0, 15.0, -80.0),
}

// MapBounds defines minimum and maximum coordinate boundaries and minimum ground height.
type MapBounds struct {
	MinX, MaxX float64
	MinZ, MaxZ float64
	MinGroundY float64
	DefaultPos message.Vec3
}

var mapBoundsTable = map[uint32]MapBounds{
	1:  {MinX: -500, MaxX: 1600, MinZ: -800, MaxZ: 1000, MinGroundY: -1.0, DefaultPos: v(366.6, 15.9, -261.5)}, // Bermuda
	2:  {MinX: -700, MaxX: 800, MinZ: -900, MaxZ: 800, MinGroundY: 2.0, DefaultPos: v(450.0, 10.0, -350.0)},   // Purgatory
	3:  {MinX: -500, MaxX: 1600, MinZ: -800, MaxZ: 1000, MinGroundY: -1.0, DefaultPos: v(366.6, 15.9, -261.5)}, // Bermuda Remastered
	4:  {MinX: -600, MaxX: 600, MinZ: -600, MaxZ: 600, MinGroundY: 0.0, DefaultPos: v(0.0, 5.0, 0.0)},          // Kalahari
	5:  {MinX: -700, MaxX: 700, MinZ: -700, MaxZ: 700, MinGroundY: 0.0, DefaultPos: v(0.0, 5.0, 0.0)},          // Alpine
	7:  {MinX: -200, MaxX: 200, MinZ: -200, MaxZ: 200, MinGroundY: 7.0, DefaultPos: v(63.25, 11.51, 16.43)},    // AlphaIsland (Training)
	19: {MinX: -400, MaxX: 600, MinZ: -400, MaxZ: 600, MinGroundY: 0.0, DefaultPos: v(220.0, 2.5, -100.0)},    // Lone Wolf Iron Cage
}

// ValidateAndClampSpawnPoint ensures the position is within map boundaries and above minimum ground level.
// If the coordinates are invalid, NaN, or falling into the void below terrain, it securely returns a safe ground spawn.
func ValidateAndClampSpawnPoint(mapID uint32, pos message.Vec3) (message.Vec3, bool) {
	if math.IsNaN(pos.X) || math.IsNaN(pos.Y) || math.IsNaN(pos.Z) ||
		math.IsInf(pos.X, 0) || math.IsInf(pos.Y, 0) || math.IsInf(pos.Z, 0) {
		b, ok := mapBoundsTable[mapID]
		if ok {
			return b.DefaultPos, false
		}
		return v(63.25, 11.51, 16.43), false
	}

	b, exists := mapBoundsTable[mapID]
	if !exists {
		// Generic fallback bounds
		if pos.Y < 0.0 {
			pos.Y = 5.0
			return pos, false
		}
		return pos, true
	}

	// Check if falling below ground level
	if pos.Y < b.MinGroundY {
		pos.Y = b.DefaultPos.Y
		pos.X = b.DefaultPos.X
		pos.Z = b.DefaultPos.Z
		return pos, false
	}

	// Check if outside map bounding box
	if pos.X < b.MinX || pos.X > b.MaxX || pos.Z < b.MinZ || pos.Z > b.MaxZ {
		return b.DefaultPos, false
	}

	return pos, true
}



// ──────────────────────────────────────────────────────────────────────────────
// Lone Wolf 1v1 — Iron Cage arenas (ADSpace1V1SpawnPoints / ADS1v1SpawnAreaFence)
// Three Iron Cage variants on Bermuda, each with a Red/Blue spawn 40 m apart.
// Fence0 = Red team (faction 0), Fence1 = Blue team (faction 1).
// Source: dump_split/ADSpace1V1SpawnPoints field transforms.
// ──────────────────────────────────────────────────────────────────────────────
var loneWolfArenas = []csArena{
	// Cage A — near Clock Tower area
	{"ironCageA", 100, v(220.0, 2.5, -100.0), v(220.0, 2.5, -140.0)},
	// Cage B — near Factory Industrial area
	{"ironCageB", 101, v(420.0, 16.2, -255.0), v(420.0, 16.2, -295.0)},
	// Cage C — near Peak / Observatory area
	{"ironCageC", 102, v(-135.0, 30.5, 360.0), v(-135.0, 30.5, 400.0)},
}

// ──────────────────────────────────────────────────────────────────────────────
// Bomb Squad sites (BombSpawnPoint — A and B plant locations + team spawns).
// Source: dump_split/BombSpawnPoint field transforms.
// ──────────────────────────────────────────────────────────────────────────────

// BombSite holds one Bomb Squad map's full layout.
type BombSite struct {
	Map     string       // map name for logging
	SiteA   message.Vec3 // bomb plant location A
	SiteB   message.Vec3 // bomb plant location B
	SpawnCT message.Vec3 // Counter-Terrorist (defender) initial spawn
	SpawnT  message.Vec3 // Terrorist (attacker) initial spawn
}

// bombSquadSites: all supported Bomb Squad maps.
// Values from BombSpawnPoint asset data and InGameShopSpawnConfig coordinates.
var bombSquadSites = []BombSite{
	{
		Map:     "Bermuda-Hacienda",
		SiteA:   v(245.0, 3.0, -120.0),
		SiteB:   v(190.0, 3.0, -85.0),
		SpawnCT: v(218.0, 4.5, -180.0),
		SpawnT:  v(218.0, 4.5, -40.0),
	},
	{
		Map:     "Purgatory-Central",
		SiteA:   v(512.0, 5.0, 380.0),
		SiteB:   v(480.0, 5.0, 420.0),
		SpawnCT: v(496.0, 5.5, 320.0),
		SpawnT:  v(496.0, 5.5, 460.0),
	},
}

// ──────────────────────────────────────────────────────────────────────────────
// Contra Squad spawn pool (12 cities — Bermuda map)
// ──────────────────────────────────────────────────────────────────────────────

// csArenas: 12 cities, each a pair of opposing gate fences (world meters).
var csArenas = []csArena{
	{"factory", 0, v(366.6, 15.9, -261.5), v(477.7, 15.9, -250.6)},
	{"clock tower", 1, v(158.8, 0.4, -148.4), v(295.3, 2.5, -85.6)},
	{"observatory", 2, v(-146.4, 30.0, 320.5), v(-122.3, 27.4, 408.8)},
	{"katulistiwa", 3, v(131.0, 2.1, 415.6), v(197.8, 1.4, 278.6)},
	{"shipyard", 4, v(306.0, 9.7, 769.7), v(420.8, 9.6, 704.9)},
	{"mars electric", 5, v(565.5, 24.7, -560.1), v(467.1, 24.7, -508.5)},
	{"pochinok", 6, v(659.5, 25.1, -227.0), v(645.6, 25.1, -335.4)},
	{"sentosa", 7, v(1188.6, 5.6, -376.0), v(1162.8, 6.0, -482.0)},
	{"cape town", 8, v(1228.0, 0.2, 116.3), v(1336.4, 0.2, 128.0)},
	{"mill", 9, v(909.9, 49.1, 450.5), v(906.9, 47.3, 546.4)},
	{"hangar", 10, v(-33.8, -0.3, 39.7), v(43.8, -0.4, 121.0)},
	{"riverside", 11, v(601.9, 14.2, 494.5), v(509.6, 14.2, 494.5)},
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

// nextLoneWolfArena picks a random Lone Wolf Iron Cage arena.
func nextLoneWolfArena() csArena {
	return loneWolfArenas[spawnRand.Intn(len(loneWolfArenas))]
}

// spawnFor returns the (position, facing) for a faction in this arena: faction 0
// spawns at Fence0, faction 1 at Fence1, each facing the opposing fence.
// For single-point arenas (training, waiting_island) both factions spawn at the
// same position facing +Z.
func (a csArena) spawnFor(faction byte) (pos, face message.Vec3) {
	switch a.City {
	case "training", "waiting_island", "social_island", "snow_training":
		// Single-point arenas: both factions start at the same position, facing +Z.
		return a.Fence0, message.Vec3{X: 0, Y: 0, Z: 1}
	}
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
