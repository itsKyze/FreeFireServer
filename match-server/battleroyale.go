package main

import (
	"fmt"
	"log"
	"math"
	"time"

	"libmadoka/match-server/message"
	"libmadoka/match-server/packet"
)

// battleroyale.go — Multi-Map Battle Royale / Ranked mode support:
//   - SafeZone (blue zone / gas ring) phase tables for all maps (Bermuda, Purgatory, Kalahari, Alpine, Bermuda Remastered)
//   - AirDrop spawn coordinates (land-only, verified non-ocean positions extracted from Unity scenes)
//   - Vending Machine (in-game shop) coordinates across all BR maps
//   - BR Ranked MMR and score delta calculation (placement, kills, damage, survival)
//   - Zombie / PVE bot spawn point list per map

// ──────────────────────────────────────────────────────────────────────────────
// SafeZone phases & Map Geometry
// ──────────────────────────────────────────────────────────────────────────────

// BRZonePhase describes one phase of the Battle Royale blue zone.
type BRZonePhase struct {
	Name       string
	Center     message.Vec3  // target circle centre (chosen at phase start)
	OuterR     float64       // starting radius in metres
	InnerR     float64       // ending radius in metres
	WaitDur    time.Duration // wait before shrink starts
	ShrinkDur  time.Duration // time to shrink OuterR -> InnerR
	DmgPerTick int           // HP lost per 2 s outside zone
}

// BRMapInfo defines the geometry, airdrops, and vending machines for a BR map.
type BRMapInfo struct {
	MapID           uint32
	Name            string
	Center          message.Vec3
	OuterRadius     float64
	InnerRadius     float64
	ZonePhases      []BRZonePhase
	AirDropSpawns   []message.Vec3
	VendingMachines []VendingMachine
	Spawns          []message.Vec3
}

// defaultBRZonePhases is the standard 8-phase BR circle schedule.
var defaultBRZonePhases = []BRZonePhase{
	{Name: "Phase0-Waiting", OuterR: 1200.0, InnerR: 800.0, WaitDur: 180 * time.Second, ShrinkDur: 120 * time.Second, DmgPerTick: 0},
	{Name: "Phase1", OuterR: 800.0, InnerR: 500.0, WaitDur: 150 * time.Second, ShrinkDur: 120 * time.Second, DmgPerTick: 1},
	{Name: "Phase2", OuterR: 500.0, InnerR: 280.0, WaitDur: 100 * time.Second, ShrinkDur: 90 * time.Second, DmgPerTick: 2},
	{Name: "Phase3", OuterR: 280.0, InnerR: 150.0, WaitDur: 75 * time.Second, ShrinkDur: 75 * time.Second, DmgPerTick: 4},
	{Name: "Phase4", OuterR: 150.0, InnerR: 80.0, WaitDur: 60 * time.Second, ShrinkDur: 60 * time.Second, DmgPerTick: 6},
	{Name: "Phase5", OuterR: 80.0, InnerR: 40.0, WaitDur: 45 * time.Second, ShrinkDur: 45 * time.Second, DmgPerTick: 8},
	{Name: "Phase6", OuterR: 40.0, InnerR: 15.0, WaitDur: 30 * time.Second, ShrinkDur: 40 * time.Second, DmgPerTick: 10},
	{Name: "Phase7-Final", OuterR: 15.0, InnerR: 3.0, WaitDur: 20 * time.Second, ShrinkDur: 30 * time.Second, DmgPerTick: 15},
}

// ──────────────────────────────────────────────────────────────────────────────
// Multi-Map Database (Coordinates extracted from 2022 Unity Scenes)
// ──────────────────────────────────────────────────────────────────────────────

// Map 1: Bermuda (Paradise)
var bermudaAirDropSpawns = []message.Vec3{
	v(365.0, 22.0, -260.0), // Factory Industrial roof
	v(157.0, 5.0, -150.0),  // Clock Tower plaza
	v(-140.0, 32.0, 325.0), // Observatory hilltop
	v(130.0, 4.0, 418.0),   // Katulistiwa square
	v(310.0, 10.0, 770.0),  // Shipyard pier
	v(560.0, 26.0, -558.0), // Mars Electric rooftop
	v(650.0, 26.0, -230.0), // Pochinok central
	v(1185.0, 7.0, -379.0), // Sentosa estate
	v(1230.0, 2.0, 120.0),  // Cape Town beach
	v(908.0, 51.0, 452.0),  // Mill hilltop
	v(-30.0, 1.0, 42.0),    // Hangar tarmac
	v(600.0, 16.0, 496.0),  // Riverside bridge
	v(480.0, 8.0, 290.0),   // Peak crossing
	v(750.0, 4.0, 120.0),   // Bimasakti crossroads
	v(320.0, 5.0, 480.0),   // Samurai Beach
	v(180.0, 15.0, -420.0), // Rim Nam Village
	v(820.0, 12.0, -150.0), // Kota Tua
	v(420.0, 30.0, 120.0),  // Peak plateau
}

// Map 2: Purgatory (Shangrila)
var purgatoryAirDropSpawns = []message.Vec3{
	v(-50.8, 26.2, 308.7),   // Mt. Villa
	v(-138.5, 43.6, 331.2),  // Marbleworks
	v(344.6, 73.2, -60.4),   // Central
	v(234.7, 10.0, -745.5),  // Brasilia
	v(-245.7, 43.9, 414.3),  // Moathouse
	v(-157.8, 18.6, -634.5), // Fire Brigade
	v(-264.5, 25.9, 697.9),  // Fields
	v(556.5, 17.9, -180.5),  // Campsite
	v(-217.3, 20.9, 517.9),  // Golf Course
	v(260.5, 30.1, 654.6),   // Forge
	v(79.1, 37.2, -328.1),   // Quarry
	v(-505.4, 11.8, 93.3),   // Ski Lodge
	v(218.5, 36.5, -379.6),  // Crossroads
	v(308.9, 88.8, 41.1),    // Lumber Mill
	v(-231.8, 37.3, 270.0),  // Villa hillside
	v(-704.7, 34.3, 415.9),  // West Shore
	v(556.9, 36.8, 52.0),    // East Shore
}

// Map 4: Kalahari (Azores)
var kalahariAirDropSpawns = []message.Vec3{
	v(260.7, 31.1, -352.8), // Command Post
	v(80.4, 37.0, -300.3),  // Refinery
	v(529.4, 10.0, -612.4), // Mammoth
	v(-733.5, 10.0, 112.2), // Santa Catarina
	v(-155.3, 44.4, 370.6), // Council Hall
	v(-75.6, 13.3, 811.6),  // Foundation
	v(-53.3, 53.0, 69.1),   // The Sub
	v(-198.6, 21.2, 623.8), // Shrines
	v(-46.8, 23.1, 462.0),  // Old Hampton
	v(320.0, 20.0, 150.0),  // Confinement
	v(150.0, 25.0, -100.0), // Stone Ridge
	v(-350.0, 18.0, -250.0),// The Maze
}

// Map 5: Alpine (Sonoran)
var alpineAirDropSpawns = []message.Vec3{
	v(451.0, 25.0, 194.0),  // Militia
	v(490.0, 20.0, -76.0),  // Snowfall
	v(249.0, 15.0, 363.0),  // Railroad
	v(600.0, 18.0, 41.0),   // Sunside
	v(620.0, 22.0, 363.0),  // Forest Red
	v(918.0, 12.0, -140.0), // Dock
	v(918.0, 20.0, 172.0),  // Basecamp
	v(474.0, 30.0, 412.0),  // Fusion
	v(719.0, 15.0, -197.0), // Garrison
	v(368.0, 14.0, -2.0),   // Stadium
	v(544.0, 18.0, 4.0),    // Central River
}

// Map 3 & 6: Bermuda Remastered / NeoParadise
var neoParadiseAirDropSpawns = []message.Vec3{
	v(120.0, 18.0, -150.0), // Academy
	v(350.0, 25.0, -220.0), // Aden's Creek
	v(520.0, 30.0, 110.0),  // Nurek Dam
	v(-180.0, 22.0, 290.0), // Samurai's Garden
	v(480.0, 10.0, 280.0),  // Peak Remastered
	v(370.0, 16.0, -255.0), // Factory
	v(165.0, 2.0, -142.0),  // Clock Tower
	v(602.0, 14.5, 492.0),  // Riverside
	v(133.0, 3.0, 415.0),   // Katulistiwa
	v(662.0, 26.0, -225.0), // Pochinok
}

// ──────────────────────────────────────────────────────────────────────────────
// Vending Machines (InGameShop)
// ──────────────────────────────────────────────────────────────────────────────

// VendingMachine holds one in-game shop machine's world position.
type VendingMachine struct {
	ID  int
	Pos message.Vec3
}

var bermudaVendingMachines = []VendingMachine{
	{1, v(366.3, 16.5, -258.0)},  // Factory — east hall
	{2, v(163.0, 2.0, -145.0)},   // Clock Tower — base
	{3, v(195.0, 2.0, 282.0)},    // Katulistiwa — market
	{4, v(312.0, 10.5, 768.0)},   // Shipyard — warehouse
	{5, v(569.0, 25.5, -555.0)},  // Mars Electric — west
	{6, v(655.0, 26.0, -330.0)},  // Pochinok — north plaza
	{7, v(1192.0, 6.5, -480.0)},  // Sentosa — garden
	{8, v(1240.0, 1.5, 125.0)},   // Cape Town — port
	{9, v(912.0, 48.5, 548.0)},   // Mill — upper road
	{10, v(-28.0, 0.5, 122.0)},   // Hangar — hangar bay
	{11, v(605.0, 15.0, 495.0)},  // Riverside — east bridge
	{12, v(480.0, 9.0, 292.0)},   // Peak — crossroad
}

var purgatoryVendingMachines = []VendingMachine{
	{101, v(230.0, 10.5, -740.0)}, // Brasilia main plaza
	{102, v(340.0, 72.0, -55.0)},  // Central market
	{103, v(-48.0, 25.5, 305.0)},  // Mt. Villa
	{104, v(-135.0, 42.0, 328.0)}, // Marbleworks
	{105, v(265.0, 29.0, 650.0)},  // Forge
	{106, v(-240.0, 42.5, 410.0)}, // Moathouse
	{107, v(550.0, 17.0, -175.0)}, // Campsite
	{108, v(85.0, 36.0, -320.0)},  // Quarry
}

var kalahariVendingMachines = []VendingMachine{
	{201, v(85.0, 36.5, -295.0)},  // Refinery center
	{202, v(255.0, 30.5, -348.0)}, // Command Post
	{203, v(-150.0, 43.5, 365.0)}, // Council Hall
	{204, v(-50.0, 52.0, 65.0)},   // The Sub
	{205, v(525.0, 9.5, -608.0)},  // Mammoth
	{206, v(-730.0, 9.5, 115.0)},  // Santa Catarina
}

var alpineVendingMachines = []VendingMachine{
	{301, v(455.0, 24.5, 190.0)},  // Militia
	{302, v(485.0, 19.5, -72.0)},  // Snowfall
	{303, v(245.0, 14.5, 360.0)},  // Railroad
	{304, v(595.0, 17.5, 45.0)},   // Sunside
	{305, v(615.0, 21.5, 360.0)},  // Forest Red
	{306, v(915.0, 19.5, 175.0)},  // Basecamp
}

// ──────────────────────────────────────────────────────────────────────────────
// Multi-Map Registry
// ──────────────────────────────────────────────────────────────────────────────

var brMaps = map[uint32]BRMapInfo{
	// Map 1: Bermuda
	1: {
		MapID:           1,
		Name:            "Bermuda",
		Center:          v(531.0, 350.0, 54.0),
		OuterRadius:     1590.0,
		InnerRadius:     700.0,
		ZonePhases:      defaultBRZonePhases,
		AirDropSpawns:   bermudaAirDropSpawns,
		VendingMachines: bermudaVendingMachines,
	},
	// Map 2: Purgatory (Shangrila)
	2: {
		MapID:           2,
		Name:            "Purgatory",
		Center:          v(0.0, 350.0, 0.0),
		OuterRadius:     1600.0,
		InnerRadius:     800.0,
		ZonePhases:      defaultBRZonePhases,
		AirDropSpawns:   purgatoryAirDropSpawns,
		VendingMachines: purgatoryVendingMachines,
	},
	// Map 3: Bermuda Remastered (NeoParadise)
	3: {
		MapID:           3,
		Name:            "Bermuda Remastered",
		Center:          v(0.0, 360.0, 0.0),
		OuterRadius:     1590.0,
		InnerRadius:     1200.0,
		ZonePhases:      defaultBRZonePhases,
		AirDropSpawns:   neoParadiseAirDropSpawns,
		VendingMachines: bermudaVendingMachines,
	},
	// Map 4: Kalahari (Azores)
	4: {
		MapID:           4,
		Name:            "Kalahari",
		Center:          v(-87.0, 350.0, -167.0),
		OuterRadius:     1600.0,
		InnerRadius:     1400.0,
		ZonePhases:      defaultBRZonePhases,
		AirDropSpawns:   kalahariAirDropSpawns,
		VendingMachines: kalahariVendingMachines,
	},
	// Map 5: Alpine (Sonoran)
	5: {
		MapID:           5,
		Name:            "Alpine",
		Center:          v(544.0, 350.0, 4.0),
		OuterRadius:     2000.0,
		InnerRadius:     900.0,
		ZonePhases:      defaultBRZonePhases,
		AirDropSpawns:   alpineAirDropSpawns,
		VendingMachines: alpineVendingMachines,
	},
	// Map 6: Bermuda MAX
	6: {
		MapID:           6,
		Name:            "Bermuda MAX",
		Center:          v(0.0, 360.0, 0.0),
		OuterRadius:     1590.0,
		InnerRadius:     1200.0,
		ZonePhases:      defaultBRZonePhases,
		AirDropSpawns:   neoParadiseAirDropSpawns,
		VendingMachines: bermudaVendingMachines,
	},
}

// GetBRMapInfo returns the map configuration for a given map ID.
func GetBRMapInfo(mapID uint32) BRMapInfo {
	if info, ok := brMaps[mapID]; ok {
		return info
	}
	return brMaps[1] // fallback to Bermuda
}

// RandomAirDropSpawnForMap picks a random land-only AirDrop position for the given map.
func RandomAirDropSpawnForMap(mapID uint32) message.Vec3 {
	info := GetBRMapInfo(mapID)
	if len(info.AirDropSpawns) == 0 {
		return info.Center
	}
	return info.AirDropSpawns[spawnRand.Intn(len(info.AirDropSpawns))]
}

// GetBRMapCenter returns the center of the specified map.
func GetBRMapCenter(mapID uint32) message.Vec3 {
	return GetBRMapInfo(mapID).Center
}

// GetBRMapRadii returns the outer and inner radius bounds for the map.
func GetBRMapRadii(mapID uint32) (outer, inner float64) {
	info := GetBRMapInfo(mapID)
	return info.OuterRadius, info.InnerRadius
}

// brZoneRadius returns (outerR, innerR) for the given map and phase index.
func brZoneRadius(mapID uint32, phase int) (outer, inner float64) {
	info := GetBRMapInfo(mapID)
	phases := info.ZonePhases
	if len(phases) == 0 {
		phases = defaultBRZonePhases
	}
	if phase < 0 {
		phase = 0
	}
	if phase >= len(phases) {
		phase = len(phases) - 1
	}
	p := phases[phase]
	return p.OuterR, p.InnerR
}

// brNextCenter picks a new zone centre that fits inside the current outer circle.
func brNextCenter(cur message.Vec3, curR, nextR float64) message.Vec3 {
	maxDisplace := curR - nextR
	if maxDisplace < 0 {
		maxDisplace = 0
	}
	angle := spawnRand.Float64() * 2 * math.Pi
	dist := spawnRand.Float64() * maxDisplace
	return message.Vec3{
		X: cur.X + dist*math.Cos(angle),
		Y: cur.Y,
		Z: cur.Z + dist*math.Sin(angle),
	}
}

// ──────────────────────────────────────────────────────────────────────────────
// BR Ranked MMR / Points Calculation System
// ──────────────────────────────────────────────────────────────────────────────

// BRRankTier represents a player's rank tier in Battle Royale.
type BRRankTier int

const (
	RankBronze BRRankTier = iota
	RankSilver
	RankGold
	RankPlatinum
	RankDiamond
	RankHeroic
	RankGrandmaster
)

// CalculateBRRankedDelta calculates the MMR/points change for a player after a BR match.
// - rankTier: current rank tier (0=Bronze, 1=Silver, 2=Gold, 3=Platinum, 4=Diamond, 5=Heroic, 6=Grandmaster)
// - placement: player's final placement in match (1=Booyah!, 2=2nd, etc.)
// - totalPlayers: total participants in match
// - kills: total player kills
// - damage: total damage dealt
// - survivalSec: seconds survived
func CalculateBRRankedDelta(rankTier BRRankTier, placement, totalPlayers, kills, damage, survivalSec int) int {
	if totalPlayers <= 0 {
		totalPlayers = 50
	}

	// 1. Placement Score
	var placementScore int
	ratio := float64(placement) / float64(totalPlayers)
	switch {
	case placement == 1:
		placementScore = 32 // Booyah!
	case placement <= 3:
		placementScore = 24
	case placement <= 5:
		placementScore = 18
	case placement <= 10:
		placementScore = 12
	case ratio <= 0.35: // Top 35%
		placementScore = 6
	case ratio <= 0.50: // Top 50%
		placementScore = 2
	case ratio <= 0.70:
		placementScore = -6
	default:
		placementScore = -15
	}

	// 2. Kill Score (capped to avoid bot-farming abuse)
	killScore := kills * 3
	if killScore > 18 {
		killScore = 18
	}

	// 3. Damage Bonus
	damageScore := damage / 250
	if damageScore > 8 {
		damageScore = 8
	}

	// 4. Survival Duration Score
	survivalScore := survivalSec / 60
	if survivalScore > 10 {
		survivalScore = 10
	}

	// 5. Tier Entry Cost / Penalty Scaling
	var tierCost int
	switch rankTier {
	case RankBronze:
		tierCost = 0 // no penalty in Bronze
	case RankSilver:
		tierCost = 5
	case RankGold:
		tierCost = 12
	case RankPlatinum:
		tierCost = 20
	case RankDiamond:
		tierCost = 28
	case RankHeroic:
		tierCost = 35
	case RankGrandmaster:
		tierCost = 42
	}

	totalDelta := placementScore + killScore + damageScore + survivalScore - tierCost

	// Bronze players cannot lose points
	if rankTier == RankBronze && totalDelta < 0 {
		totalDelta = 0
	}

	return totalDelta
}

// ──────────────────────────────────────────────────────────────────────────────
// Zombie / PVE / Bot spawn points — Bermuda
// ──────────────────────────────────────────────────────────────────────────────

// BotSpawnPoint is one NPC/bot initial position + facing.
type BotSpawnPoint struct {
	Pos  message.Vec3
	Face message.Vec3 // normalised +Y=0 facing direction
	Zone string       // area name (for logging / zone-spawn pairing)
}

var zombieSpawnPoints = []BotSpawnPoint{
	{v(370.0, 16.0, -255.0), v(0, 0, 1), "Factory"},
	{v(165.0, 2.0, -142.0), v(1, 0, 0), "Clock Tower"},
	{v(-138.0, 31.0, 323.0), v(0, 0, -1), "Observatory"},
	{v(133.0, 3.0, 415.0), v(-1, 0, 0), "Katulistiwa"},
	{v(310.0, 10.0, 766.0), v(0, 0, -1), "Shipyard"},
	{v(562.0, 25.0, -557.0), v(0, 0, 1), "Mars Electric"},
	{v(662.0, 26.0, -225.0), v(1, 0, 0), "Pochinok"},
	{v(1191.0, 6.0, -374.0), v(-1, 0, 0), "Sentosa"},
	{v(1232.0, 1.0, 118.0), v(0, 0, 1), "Cape Town"},
	{v(912.0, 50.0, 451.0), v(0, 0, -1), "Mill"},
	{v(-31.0, 0.0, 42.0), v(1, 0, 0), "Hangar"},
	{v(602.0, 14.5, 492.0), v(0, 0, 1), "Riverside"},
}

// Training ground static dummy positions — AlphaIsland Combat Zone.
var trainingDummySpawns = []BotSpawnPoint{
	{v(10.0, 8.91, 95.0), v(0, 0, -1), "DummyRow1-Pos1"},
	{v(13.5, 8.91, 95.0), v(0, 0, -1), "DummyRow1-Pos2"},
	{v(17.0, 8.91, 95.0), v(0, 0, -1), "DummyRow1-Pos3"},
	{v(10.0, 8.91, 108.0), v(0, 0, -1), "DummyRow2-Pos1"},
	{v(13.5, 8.91, 108.0), v(0, 0, -1), "DummyRow2-Pos2"},
	{v(17.0, 8.91, 108.0), v(0, 0, -1), "DummyRow2-Pos3"},
	{v(10.0, 8.91, 121.0), v(0, 0, -1), "DummyRow3-Pos1"},
	{v(13.5, 8.91, 121.0), v(0, 0, -1), "DummyRow3-Pos2"},
	{v(17.0, 8.91, 121.0), v(0, 0, -1), "DummyRow3-Pos3"},
}

// ──────────────────────────────────────────────────────────────────────────────
// BR Zone broadcast & AirDrop Spawning
// ──────────────────────────────────────────────────────────────────────────────

// sendBRZone broadcasts a Battle Royale SafeZone packet (cmd 117).
func (s *session) sendBRZone(stage byte, outerCenter message.Vec3, outerR float64,
	innerCenter message.Vec3, innerR float64, timeSpan byte, dur time.Duration) {
	s.sendZone(stage, outerCenter, outerR, innerCenter, innerR, timeSpan, dur)
}

// broadcastAirDropLanding announces an AirDrop arrival to all players in the match.
// cmd 175 (CmdAirDrop) payload: [X i32 mm][Y i32 mm][Z i32 mm][dropID u32].
func (m *Match) broadcastAirDropLanding(pos message.Vec3, dropID uint32) {
	if m == nil {
		return
	}
	buf := make([]byte, 16)
	putI32mm := func(off int, v float64) {
		mm := int32(v * 1000)
		buf[off+0] = byte(mm)
		buf[off+1] = byte(mm >> 8)
		buf[off+2] = byte(mm >> 16)
		buf[off+3] = byte(mm >> 24)
	}
	putI32mm(0, pos.X)
	putI32mm(4, pos.Y)
	putI32mm(8, pos.Z)
	buf[12] = byte(dropID)
	buf[13] = byte(dropID >> 8)
	buf[14] = byte(dropID >> 16)
	buf[15] = byte(dropID >> 24)
	m.broadcastData(packet.CmdAirDrop, buf, fmt.Sprintf("cmd=175 AirDrop id=%d pos=(%.0f,%.0f,%.0f)", dropID, pos.X, pos.Y, pos.Z))
	log.Printf("[mm-br] AirDrop id=%d landing at (%.0f, %.0f, %.0f)", dropID, pos.X, pos.Y, pos.Z)
}

// allocContainerID returns the next runtime ContainerObjectID on the match.
func (m *Match) allocContainerID() uint16 {
	if m.containers == nil {
		m.containers = map[uint16]*container{}
	}
	if m.nextContainerID < runtimeContainerBase || m.nextContainerID > runtimeContainerMax {
		m.nextContainerID = runtimeContainerBase
	}
	id := m.nextContainerID
	next := id + 1
	if next > runtimeContainerMax || next < runtimeContainerBase {
		next = runtimeContainerBase
	}
	m.nextContainerID = next
	return id
}

// nextUID allocates a fresh unique item-instance ID on the match.
func (m *Match) nextUID() uint32 {
	if m.s != nil {
		return m.s.nextUID()
	}
	m.airDropID++
	return 950000 + m.airDropID
}

// currentMapID returns the active map ID for this match.
func (m *Match) currentMapID() uint32 {
	if m.s != nil && m.s.player.MapID != 0 {
		return m.s.player.MapID
	}
	return 1 // default Bermuda
}

// spawnAirDrop handles the complete AirDrop event and physical crate creation:
// 1. Determines the drop position (arena center for CS, or map-specific land coordinates for BR).
// 2. Broadcasts cmd 175 (CmdAirDrop) to trigger plane sound and parachute animation on clients.
// 3. Allocates a ground container (ContainerAirDrop = 3) and populates it with high-tier loot.
// 4. Stores the container in m.containers and broadcasts cmd 225 (CmdAddPickupList).
func (m *Match) spawnAirDrop() {
	if m == nil {
		return
	}
	m.airDropID++
	dropID := m.airDropID

	// Position: near arena center if in CS arena, else map-aware land spawn for BR
	var pos message.Vec3
	if m.arena.gateSpan() > 0 && m.arena.City != "waiting_island" {
		c := m.arena.center()
		pos = message.Vec3{
			X: c.X + (spawnRand.Float64()*10 - 5),
			Y: c.Y + 0.5,
			Z: c.Z + (spawnRand.Float64()*10 - 5),
		}
	} else {
		mapID := m.currentMapID()
		pos = RandomAirDropSpawnForMap(mapID)
	}

	// 1. Broadcast the aerial airdrop event (cmd 175)
	m.broadcastAirDropLanding(pos, dropID)

	// 2. Build high-tier loot list
	boxID := m.allocContainerID()
	box := &container{
		id:    boxID,
		pos:   pos,
		ctype: message.ContainerAirDrop,
	}

	// Select a high-tier weapon (AWM=4, M249=14, Groza=24, SVD=19)
	weapons := []uint32{4, 14, 24, 19}
	wData := weapons[spawnRand.Intn(len(weapons))]
	wUID := m.nextUID()
	wMag := loadedMagFor(wData, 0)
	ammoType := weaponAmmo[wData]
	if ammoType == 0 {
		ammoType = 201
	}

	box.items = append(box.items, lootItem{
		unique:  wUID,
		data:    wData,
		count:   1,
		runtime: wMag,
	})

	// Ammo stack (60 count)
	ammoUID := m.nextUID()
	box.items = append(box.items, lootItem{
		unique:  ammoUID,
		data:    ammoType,
		count:   60,
		runtime: 0,
	})

	// Lvl 3 Vest
	vestUID := m.nextUID()
	box.items = append(box.items, lootItem{
		unique:  vestUID,
		data:    303,
		count:   1,
		runtime: 0,
	})

	// Lvl 3 Helmet
	helmUID := m.nextUID()
	box.items = append(box.items, lootItem{
		unique:  helmUID,
		data:    306,
		count:   1,
		runtime: 0,
	})

	// Gloo Walls x3
	glooUID := m.nextUID()
	box.items = append(box.items, lootItem{
		unique:  glooUID,
		data:    1201,
		count:   3,
		runtime: 0,
	})

	// Medkit x3
	medUID := m.nextUID()
	box.items = append(box.items, lootItem{
		unique:  medUID,
		data:    101,
		count:   3,
		runtime: 3,
	})

	m.containers[boxID] = box

	// Convert loot items to wire pickup format
	var pickups []message.PickupItem
	for _, it := range box.items {
		pickups = append(pickups, it.pickupItem(boxID))
	}

	// 3. Broadcast physical crate ground loot (cmd 225 AddPickupList)
	pkt := message.AddPickupList(pickups, box.pos, message.ContainerAirDrop)
	m.broadcastData(packet.CmdAddPickupList, pkt, fmt.Sprintf("cmd=225 AddPickupList AirDrop crate id=%d items=%d", boxID, len(pickups)))

	log.Printf("[mm-br] AirDrop crate spawned successfully: boxID=%d, dropID=%d at (%.1f, %.1f, %.1f) on map=%d with %d items",
		boxID, dropID, pos.X, pos.Y, pos.Z, m.currentMapID(), len(pickups))
}

// spawnBRInitialMapLoot populates ground loot crates in all towns and key areas across the map.
func (m *Match) spawnBRInitialMapLoot() {
	if m == nil || m.containers == nil {
		if m.containers == nil {
			m.containers = make(map[uint16]*container)
		}
	}
	mapID := m.currentMapID()
	var locations []message.Vec3

	switch mapID {
	case 1, 0, 3, 6:
		locations = bermudaAirDropSpawns
	case 2:
		locations = purgatoryAirDropSpawns
	case 4:
		locations = kalahariAirDropSpawns
	case 5:
		locations = alpineAirDropSpawns
	default:
		locations = bermudaAirDropSpawns
	}

	lootWeapons := []uint32{1, 2, 4, 5, 6, 7, 8, 11, 13, 14, 16, 27}
	for i, loc := range locations {
		boxID := m.allocContainerID()
		box := &container{
			id:    boxID,
			pos:   loc,
			ctype: message.ContainerDynamic,
		}

		wData := lootWeapons[i%len(lootWeapons)]
		wUID := m.nextUID()
		wMag := loadedMagFor(wData, 0)
		ammoType := weaponAmmo[wData]
		if ammoType == 0 {
			ammoType = 201
		}

		box.items = append(box.items, lootItem{
			unique:  wUID,
			data:    wData,
			count:   1,
			runtime: wMag,
		})
		box.items = append(box.items, lootItem{
			unique:  m.nextUID(),
			data:    ammoType,
			count:   60,
			runtime: 0,
		})
		box.items = append(box.items, lootItem{
			unique:  m.nextUID(),
			data:    101, // Medkit
			count:   2,
			runtime: 2,
		})
		box.items = append(box.items, lootItem{
			unique:  m.nextUID(),
			data:    1201, // Gloo Wall
			count:   2,
			runtime: 0,
		})
		box.items = append(box.items, lootItem{
			unique:  m.nextUID(),
			data:    302, // Lvl 2 Vest
			count:   1,
			runtime: 0,
		})

		m.containers[boxID] = box

		var pickups []message.PickupItem
		for _, it := range box.items {
			pickups = append(pickups, it.pickupItem(boxID))
		}
		pkt := message.AddPickupList(pickups, box.pos, box.ctype)
		m.broadcastData(packet.CmdAddPickupList, pkt, "")
	}
	log.Printf("[mm-br] Initial BR ground loot spawned: %d supply crates across map=%d", len(locations), mapID)
}

// resyncAllContainers sends all currently active ground crates to a joining/reconnecting player.
func (m *Match) resyncAllContainers(s *session) {
	if m == nil || s == nil || len(m.containers) == 0 {
		return
	}
	for boxID, box := range m.containers {
		if len(box.items) == 0 {
			continue
		}
		var pickups []message.PickupItem
		for _, it := range box.items {
			pickups = append(pickups, it.pickupItem(boxID))
		}
		pkt := message.AddPickupList(pickups, box.pos, box.ctype)
		s.sendData(packet.CmdAddPickupList, pkt)
	}
	log.Printf("[mm-br] Resynced %d loot crates to player uid=%d", len(m.containers), s.player.AccountID)
}

// GetBRFlightLine returns the airplane flight path trajectory for a BR map.
// Start and End vectors define the line across the island at altitude Y=350m.
// startTime is the server game time (in seconds) when the flight starts.
func GetBRFlightLine(mapID uint32, startTime float32) *message.FlightLine {
	var start, end message.Vec3
	altitude := 350.0
	speed := float32(45.0)

	switch mapID {
	case 1, 0: // Bermuda (crosses Sentosa -> Peak -> Observatory)
		start = message.Vec3{X: 1150.0, Y: altitude, Z: -450.0}
		end = message.Vec3{X: -150.0, Y: altitude, Z: 550.0}
	case 2: // Purgatory (crosses Brasilia -> Moathouse)
		start = message.Vec3{X: 450.0, Y: altitude, Z: -600.0}
		end = message.Vec3{X: -350.0, Y: altitude, Z: 500.0}
	case 3, 6: // Bermuda Remastered
		start = message.Vec3{X: 1150.0, Y: altitude, Z: -450.0}
		end = message.Vec3{X: -150.0, Y: altitude, Z: 550.0}
	case 4: // Kalahari
		start = message.Vec3{X: -300.0, Y: altitude, Z: -350.0}
		end = message.Vec3{X: 400.0, Y: altitude, Z: 450.0}
	case 5: // Alpine
		start = message.Vec3{X: 500.0, Y: altitude, Z: -400.0}
		end = message.Vec3{X: -400.0, Y: altitude, Z: 500.0}
	default:
		c := GetBRMapCenter(mapID)
		start = message.Vec3{X: c.X + 600.0, Y: altitude, Z: c.Z - 600.0}
		end = message.Vec3{X: c.X - 600.0, Y: altitude, Z: c.Z + 600.0}
	}

	return &message.FlightLine{
		ID:    1,
		Start: start,
		End:   end,
		Speed: speed,
		Time:  startTime,
	}
}

// GetBRPlaneSpawn returns the shared sky plane flight-path start position for a map.
func GetBRPlaneSpawn(mapID uint32, slot int) (message.Vec3, message.Vec3) {
	fl := GetBRFlightLine(mapID, 0)
	facing := message.Vec3{X: 1, Y: 0, Z: 0}
	return fl.Start, facing
}

// GetBRGroundLanding returns a valid ground-level position on the BR map for a given slot.
// Uses CS arena fence positions which are extracted from Unity scene transforms and are
// confirmed to be on solid, walkable ground (not roofs or ocean).
func GetBRGroundLanding(mapID uint32, slot int) (message.Vec3, message.Vec3) {
	// Bermuda (map 1) ground-verified positions from CS arena fences
	// These are extracted from PVP_Bermuda.unity QualityObject fence transforms
	bermudaGround := []message.Vec3{
		v(366.6, 15.9, -261.5), // Factory Industrial ground
		v(158.8, 0.4, -148.4),  // Clock Tower ground
		v(131.0, 2.1, 415.6),   // Katulistiwa ground
		v(306.0, 9.7, 769.7),   // Shipyard ground
		v(659.5, 25.1, -227.0), // Pochinok ground
		v(1188.6, 5.6, -376.0), // Sentosa ground
		v(1228.0, 0.2, 116.3),  // Cape Town ground
		v(909.9, 49.1, 450.5),  // Mill ground
		v(-33.8, -0.3, 39.7),   // Hangar ground
		v(601.9, 14.2, 494.5),  // Riverside ground
	}

	var pos message.Vec3
	if mapID == 1 || mapID == 0 {
		pos = bermudaGround[slot%len(bermudaGround)]
	} else {
		// For other maps, use the map center at a safe ground Y
		c := GetBRMapCenter(mapID)
		pos = message.Vec3{X: c.X, Y: 5.0, Z: c.Z}
	}
	facing := message.Vec3{X: 0, Y: 0, Z: 1}
	return pos, facing
}

