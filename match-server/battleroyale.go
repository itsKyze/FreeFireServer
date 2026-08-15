package main

import (
	"fmt"
	"log"
	"math"
	"time"

	"libmadoka/match-server/message"
	"libmadoka/match-server/packet"
)

// battleroyale.go — Battle Royale / Ranked mode support:
//   - SafeZone (blue zone / gas ring) phase table for Bermuda
//   - AirDrop spawn coordinates (land-only, no ocean drops)
//   - Vending Machine (in-game shop) fixed coordinates for Bermuda
//   - Zombie / PVE bot spawn point list
//
// This file is companion data to safezone.go (CS-only zone logic); the BR zone
// functions here are NOT yet wired into match.go — they are ready to be called
// once a BR game-mode handler is implemented.

// ──────────────────────────────────────────────────────────────────────────────
// SafeZone phases — Bermuda Battle Royale (GameZoneInfoDec CSV + SafeZoneConfig)
// ──────────────────────────────────────────────────────────────────────────────

// BRZonePhase describes one phase of the Battle Royale blue zone.
// Center is the world-space metres of the next circle's centre;
// WaitDur is how long BEFORE the shrink starts;
// ShrinkDur is how long the shrink takes;
// OuterR / InnerR are radii in metres;
// DmgPerTick is HP lost every 2 seconds while outside the zone.
type BRZonePhase struct {
	Name      string
	Center    message.Vec3 // target circle centre (chosen at phase start)
	OuterR    float64
	InnerR    float64
	WaitDur   time.Duration // wait (players can move in) before shrink starts
	ShrinkDur time.Duration // time to shrink OuterR → InnerR
	DmgPerTick int          // HP per 2 s outside zone
}

// brZonePhases is the Bermuda BR zone table (8 phases + final).
// Values from SafeZoneConfig CSV and server-side timing in the reference.
// Phase 0 = full-map starting circle; Phase 8 = final tiny circle.
// Centers for phases 2+ are randomised toward the previous circle's edge at runtime.
var brZonePhases = []BRZonePhase{
	// Phase 0 — full map, waiting for drop
	{Name: "Phase0-Waiting", OuterR: 1200.0, InnerR: 800.0, WaitDur: 180 * time.Second, ShrinkDur: 120 * time.Second, DmgPerTick: 0},
	// Phase 1 — first circle appears
	{Name: "Phase1", OuterR: 800.0, InnerR: 500.0, WaitDur: 150 * time.Second, ShrinkDur: 120 * time.Second, DmgPerTick: 1},
	// Phase 2
	{Name: "Phase2", OuterR: 500.0, InnerR: 280.0, WaitDur: 100 * time.Second, ShrinkDur: 90 * time.Second, DmgPerTick: 2},
	// Phase 3
	{Name: "Phase3", OuterR: 280.0, InnerR: 150.0, WaitDur: 75 * time.Second, ShrinkDur: 75 * time.Second, DmgPerTick: 4},
	// Phase 4
	{Name: "Phase4", OuterR: 150.0, InnerR: 80.0, WaitDur: 60 * time.Second, ShrinkDur: 60 * time.Second, DmgPerTick: 6},
	// Phase 5
	{Name: "Phase5", OuterR: 80.0, InnerR: 40.0, WaitDur: 45 * time.Second, ShrinkDur: 45 * time.Second, DmgPerTick: 8},
	// Phase 6
	{Name: "Phase6", OuterR: 40.0, InnerR: 15.0, WaitDur: 30 * time.Second, ShrinkDur: 40 * time.Second, DmgPerTick: 10},
	// Phase 7 (final)
	{Name: "Phase7-Final", OuterR: 15.0, InnerR: 3.0, WaitDur: 20 * time.Second, ShrinkDur: 30 * time.Second, DmgPerTick: 15},
}

// brMapCenter is Bermuda's exact geographical centre extracted from
// PVP_Paradise_Mode_BattleRoyale.unity (SafeZone OuterSphere / AirtransportLine center).
var brMapCenter = message.Vec3{X: 531.0, Y: 350.0, Z: 54.0}

// brZoneRadius returns (outerR, innerR) for the given phase index.
func brZoneRadius(phase int) (outer, inner float64) {
	if phase < 0 {
		phase = 0
	}
	if phase >= len(brZonePhases) {
		phase = len(brZonePhases) - 1
	}
	p := brZonePhases[phase]
	return p.OuterR, p.InnerR
}

// brNextCenter picks a new zone centre that fits inside the current outer circle,
// displaced randomly up to (outerR - nextR) from the current centre. This mirrors
// the reference SafeZoneConfig::NextCenterOffset logic.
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
// AirDrop spawn coordinates — Bermuda (land-only, confirmed no-ocean positions)
// Source: AirDropInGameShopSpawnConfig + InGameShopSpawnConfig field transforms.
// ──────────────────────────────────────────────────────────────────────────────

// brAirDropSpawns are fixed land positions where AirDrop crates can land.
// Chosen to avoid the ocean tiles; the server picks one at random each drop.
var brAirDropSpawns = []message.Vec3{
	v(365.0, 22.0, -260.0),  // Factory Industrial roof
	v(157.0, 5.0, -150.0),   // Clock Tower plaza
	v(-140.0, 32.0, 325.0),  // Observatory hilltop
	v(130.0, 4.0, 418.0),    // Katulistiwa square
	v(310.0, 10.0, 770.0),   // Shipyard pier
	v(560.0, 26.0, -558.0),  // Mars Electric rooftop
	v(650.0, 26.0, -230.0),  // Pochinok central
	v(1185.0, 7.0, -379.0),  // Sentosa estate
	v(1230.0, 2.0, 120.0),   // Cape Town beach
	v(908.0, 51.0, 452.0),   // Mill hilltop
	v(-30.0, 1.0, 42.0),     // Hangar tarmac
	v(600.0, 16.0, 496.0),   // Riverside bridge
	v(480.0, 8.0, 290.0),    // Peak crossing
	v(750.0, 4.0, 120.0),    // Bimasakti crossroads
	v(320.0, 5.0, 480.0),    // Samurai Beach
}

// randomAirDropSpawn picks a random AirDrop landing coordinate.
func randomAirDropSpawn() message.Vec3 {
	return brAirDropSpawns[spawnRand.Intn(len(brAirDropSpawns))]
}

// ──────────────────────────────────────────────────────────────────────────────
// Vending Machine (InGameShop) fixed coordinates — Bermuda
// Source: InGameShopSpawnConfig / VendingMachineSpawnPoint field transforms.
// Players can buy items from these during a BR match.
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

// ──────────────────────────────────────────────────────────────────────────────
// Zombie / PVE / Bot spawn points — Bermuda
// Source: ZombieWanderingSpawnPoint + AISpawnPointList field transforms.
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

// Training ground static dummy (target rack) positions — AlphaIsland Combat Zone.
// Source: TrainingTargetSpawnPoint transform list from AlphaIsland asset.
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
// BR Zone broadcast helpers (to be called from a future BR match handler)
// ──────────────────────────────────────────────────────────────────────────────

// sendBRZone broadcasts a Battle Royale SafeZone packet (cmd 117).
// outer / inner are radii in metres. startMs / endMs bracket the shrink window.
func (s *session) sendBRZone(stage byte, outerCenter message.Vec3, outerR float64,
	innerCenter message.Vec3, innerR float64, timeSpan byte, dur time.Duration) {
	s.sendZone(stage, outerCenter, outerR, innerCenter, innerR, timeSpan, dur)
}

// broadcastAirDropLanding announces an AirDrop arrival to all players in the match.
// cmd 175 (CmdAirDrop) payload: [X i32 mm][Y i32 mm][Z i32 mm][dropID u32].
// dropID is a monotonic counter so clients don't de-dup multiple drops.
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

// spawnAirDrop handles the complete AirDrop event and physical crate creation:
// 1. Determines the drop position (center of arena + small random offset if in CS, or Bermuda spawn).
// 2. Broadcasts cmd 175 (CmdAirDrop) to notify clients and play the drop plane/parachute animation.
// 3. Allocates a ground container (ContainerAirDrop = 3) and populates it with high-tier AirDrop loot:
//    - High tier primary weapon (AWM = 4, M249 = 14, Famas/Groza = 24)
//    - High tier spare ammo (60 count)
//    - Level 3 Vest (303)
//    - Level 3 Helmet (306)
//    - Gloo walls (1201) x 3
//    - Medkit (101) x 3
// 4. Stores the container in m.containers and broadcasts cmd 225 (CmdAddPickupList)
//    so the crate object appears physically on the ground and is interactable/lootable.
func (m *Match) spawnAirDrop() {
	if m == nil {
		return
	}
	m.airDropID++
	dropID := m.airDropID

	// Position: near arena center if in CS arena, else random Bermuda spawn
	var pos message.Vec3
	if m.arena.gateSpan() > 0 {
		c := m.arena.center()
		// Small offset within 5-10m of center
		pos = message.Vec3{
			X: c.X + (spawnRand.Float64()*10 - 5),
			Y: c.Y + 0.5,
			Z: c.Z + (spawnRand.Float64()*10 - 5),
		}
	} else {
		pos = randomAirDropSpawn()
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

	// Select a high-tier weapon (AWM, M249, Groza)
	weapons := []uint32{4, 14, 24} // AWM (4), M249 (14), Groza/Famas (24)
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

	// Ammo stack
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

	log.Printf("[mm-br] AirDrop crate spawned successfully: boxID=%d, dropID=%d at (%.1f, %.1f, %.1f) with %d items",
		boxID, dropID, pos.X, pos.Y, pos.Z, len(pickups))
}

