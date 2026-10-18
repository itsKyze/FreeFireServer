package main

import (
	"encoding/binary"
	"fmt"
	"log"
	"math/rand"
	"sort"
	"sync"
	"time"

	"libmadoka/match-server/message"
	"libmadoka/match-server/packet"
)

// Training inventory catalogue. Weapon IDs are loaded from the embedded 1.69.1
// WeaponTable at init time (weapons.go -> weaponAmmo), so the Training rack stays in
// sync with the same weapon table used by the CS shop/purchase code instead of a tiny
// hand-maintained list.
var trainingCaseItems = map[uint32][]uint32{
	1002: {301, 302, 303, 304, 305, 306, 309, 310, 106},
	1003: {601, 1201}, // frag + gloo wall (building slot 13)
}

// grantTrainingStarterWeapons gives every Training player a basic pistol
// and M1887 using the existing CS inventory/equipment path.
// WeaponTable.csv IDs: Desert Eagle = 9, M1887 = 41.
func (s *session) grantTrainingStarterWeapons() {
	if s == nil || s.match == nil || !s.match.training {
		return
	}

	before := s.equipSnapshot()

	deagle := &message.ShopItem{
		ItemID: 9,
		Price:  0,
		Filter: 1,
	}
	inv1, attach1, equip1, outgoing1, mounts1 := s.addPurchasedItem(deagle, 1)

	m1887 := &message.ShopItem{
		ItemID: 41,
		Price:  0,
		Filter: 1,
	}
	inv2, attach2, equip2, outgoing2, mounts2 := s.addPurchasedItem(m1887, 1)

	inv := append(inv1, inv2...)
	attach := append(attach1, attach2...)
	outgoing := append(outgoing1, outgoing2...)
	mounts := append(mounts1, mounts2...)

	_ = equip1
	_ = equip2

	if len(inv) > 0 || len(attach) > 0 {
		body := s.currentInventorySync()
		s.sendDataLog(
			packet.CmdSyncInventory,
			body,
			"cmd=174 Training starter weapons Desert Eagle(9)+M1887(41)",
		)
	}

	if len(mounts) > 0 {
		s.sendAttachEquips(mounts)
	}

	if len(outgoing) > 0 {
		s.dropOverriddenAfterEquip(outgoing)
	}

	s.broadcastEquipDiff(before)

	s.sendVar(packet.CmdPRISync, s.match.priPayload(), 1)

	log.Printf(
		"[mm-udp] Training starter weapons granted ent=%#x DesertEagle=9 M1887=41",
		s.entityID,
	)
}

func trainingWeaponIDs() []uint32 {
	ids := make([]uint32, 0, len(weaponAmmo))
	for id := range weaponAmmo {
		// Only the normal 1.69.1 weapon/ammo families are exposed by the rack.
		// Special melee/event objects have no weaponAmmo entry and therefore do not
		// accidentally become Training firearms.
		ids = append(ids, id)
	}
	sort.Slice(ids, func(i, j int) bool { return ids[i] < ids[j] })
	return ids
}

func trainingCatalogForPlayer(p *session, shopID uint32) []uint32 {
	_ = p
	if shopID == 1001 {
		// The old Training server opened the weapon case from its complete
		// weapon catalogue, not from the account weapon_rack selection.  Keep
		// that behaviour here: the 1.69.1 client gets every normal firearm in
		// the "New"/weapon category instead of only the one saved rack item.
		return trainingWeaponIDs()
	}
	return append([]uint32(nil), trainingCaseItems[shopID]...)
}

func trainingItemAllowed(itemID uint32) bool {
	return true // Allow all weapons, attachments, armour, and throwables in Training Ground
}

// trainingShopMeta mirrors the CS shop's item metadata with zero price for Training Ground.
func trainingShopMeta(itemID uint32) message.ShopItem {
	for _, it := range csShopItems {
		if it.ItemID == itemID {
			res := it
			res.Price = 0
			return res
		}
	}
	filter := byte(1) // weapon
	if itemID == 601 || itemID == 1201 || itemID == 602 || itemID == 603 {
		filter = shopFilterThrowable
	} else if _, ok := armorSlot[itemID]; ok {
		filter = 2
	} else if (itemID >= 301 && itemID <= 310) || itemID == 106 {
		filter = 2
	} else if itemID >= 500 && itemID <= 560 {
		filter = 3 // attachment
	}
	return message.ShopItem{ItemID: itemID, Price: 0, Filter: filter}
}

// Training (game_mode 23 / map 7, Alpha Island) is a free-roam mode, not a
// Contra Squad round. Keep its join path deliberately small: spawn the player,
// finish the join handshake, and let the client run the Training scene without
// the CS shop/round/safe-zone/cancel state machine layered on top.
var trainingSharedMu sync.Mutex
var trainingShared *Match

const (
	trainingZoneSocial  byte = 1
	trainingZonePolygon byte = 2
	trainingZoneRange   byte = 3
	trainingZoneGloo    byte = 4
	trainingZoneGrenade byte = 5

	trainingMaxPlayers = 50

	// ECustomRoomSetting2_FriendDmg = 32. Training is a free-for-all polygon,
	// so the client must not suppress fire between players that happen to share
	// the same team bucket. The server also applies damage without a team gate.
	trainingFriendDamage uint32 = 32
)

// Training polygon spawn points. The first point is the previously verified
// spawn (-25,10,35) shown as the red marker in the supplied map screenshot.
// The other four points are mapped from the four green markers in that same
// screenshot relative to the known red point. Keeping them in one table makes
// future coordinate corrections trivial without changing the respawn logic.
var trainingPolygonSpawns = []message.Vec3{
	{X: -25, Y: 10, Z: 35},
	{X: -25, Y: 10, Z: 80},
	{X: 25, Y: 10, Z: 80},
	{X: -4, Y: 10, Z: 50},
	{X: 36, Y: 10, Z: 15},
}

func randomTrainingPolygonSpawn() message.Vec3 {
	if len(trainingPolygonSpawns) == 0 {
		return message.Vec3{X: -25, Y: 10, Z: 35}
	}
	return trainingPolygonSpawns[rand.Intn(len(trainingPolygonSpawns))]
}

func setTrainingPolygonSpawn(s *session) {
	if s == nil {
		return
	}
	s.player.SpawnPos = randomTrainingPolygonSpawn()
	s.player.SpawnFace = message.Vec3{X: 0, Y: 0, Z: 1}
	s.playerPos = s.player.SpawnPos
}

// resendTrainingSkillJoin replays the local PLAYER_JOIN after the Training scene
// is fully admitted. The lobby/matchmaker already carries the authoritative
// skill_slots in the JWT; this second identical join is intentionally limited to
// the local pawn and gives Training's HUD the same character-skill initialization
// opportunity as the normal match scene without changing the stored loadout.
func (m *Match) resendTrainingSkillJoin(s *session) {
	// FF LEGEND's joinPlayer has cosmetic/equipment Slots, not SkillSlots.
	// Do not resend PLAYER_JOIN based on unrelated inventory slot data.
	// Active skill state is initialized by session.initSkillState().
	if s == nil || s.match == nil {
		return
	}
	s.initSkillState()
}

func (s *session) startTrainingMatch() {
	trainingSharedMu.Lock()
	m := trainingShared
	if m != nil && m.ended {
		m = nil
		trainingShared = nil
	}
	if m == nil {
		m = newMatch(s)
		m.training = true
		m.settings = defaultMatchSettings()
		m.settings.maxHP = 200
		m.settings.roomSetting = 0                     // never enable NoSkill in Training
		m.settings.roomSetting2 = trainingFriendDamage // allow friendly-fire/FREE-FOR-ALL damage
		m.trainingRespawn = make(map[uint32]time.Time)
		m.addPlayer(s)
		s.player.SpawnPos = message.Vec3{X: 66, Y: 12, Z: 15}
		s.player.SpawnFace = message.Vec3{X: 0, Y: 0, Z: 1}
		s.playerPos = s.player.SpawnPos
		s.trainingZone = trainingZoneRange

		s.weapons = map[byte]csWeapon{}
		s.clientUIDs = map[uint32]lootItem{}
		s.equipment = []message.Equipment{}
		s.attachments = nil
		m.initHP()
		// Do not force a default firearm in the shooting range. If the player never
		// chooses a weapon from the rack, the defaults are granted on polygon entry.
		s.ensureTrainingGloo(3)
		m.containers = make(map[uint16]*container)
		m.flags = make(map[uint32]flagObject)
		trainingShared = m
		trainingSharedMu.Unlock()

		s.sendDataLog(packet.CmdJoinMatchRes, message.JoinMatchRes(0, s.player.MatchID, m.settings.roomSetting, m.settings.roomSetting2, nil),
			"cmd=100 Training JoinMatchRes result=0 friend_dmg=1 no_skill=0")
		s.sendDataLog(packet.CmdPlayerJoin, message.PlayerJoin(s.player, m.serverTick()),
			"cmd=101 Training PLAYER_JOIN")
		s.sendDataLog(packet.CmdJoinMatchFinished, message.JoinMatchFinished(),
			"cmd=130 Training JoinMatchFinished")
		m.resendTrainingSkillJoin(s)

		s.sendDataLog(packet.CmdSyncRegionActivities,
			message.SyncRegionActivities([]string{}, "", "", "", message.RegionActivityPool{}),
			"cmd=176 Training SYNC_REGION_ACTIVITIES empty")

		m.bindAll()
		s.sendVar(packet.CmdPRISync, m.priPayload(), 3)
		s.startTrainingLoop()
		log.Printf("[mm-udp] -> Training shared session created zone=range players=1/%d %v", trainingMaxPlayers, s.remote)
		return
	}

	if len(m.players) >= trainingMaxPlayers {
		trainingSharedMu.Unlock()
		log.Printf("[mm-udp] Training shared session full (%d) %v", trainingMaxPlayers, s.remote)
		return
	}
	// Admission itself must happen on the existing match loop.
	trainingSharedMu.Unlock()
	s.match = m
	s.syncStarted = true
	s.enqueue(func() { m.admitTrainingPlayer(s) })
}

func (m *Match) admitTrainingPlayer(s *session) {
	if len(m.players) >= trainingMaxPlayers || m.sessionByEntity(s.entityID) != nil {
		return
	}
	// Training participants are all in one shared Match, but visibility is filtered by zone:
	// range is private, polygon/social are shared.
	m.addPlayer(s)
	s.player.SpawnPos = message.Vec3{X: 66, Y: 12, Z: 15}
	s.player.SpawnFace = message.Vec3{X: 0, Y: 0, Z: 1}
	s.playerPos = s.player.SpawnPos
	s.trainingZone = trainingZoneRange
	s.weapons = map[byte]csWeapon{}
	s.clientUIDs = map[uint32]lootItem{}
	s.equipment = []message.Equipment{}
	s.attachments = nil
	m.hp[s.entityID] = 200
	// Do not force a default firearm on admission. The fallback loadout is granted
	// when this player enters the polygon, but only if they never selected a rack weapon.
	s.ensureTrainingGloo(3)
	m.life[s.entityID] = lifeAlive
	m.kills[s.entityID] = 0
	m.deaths[s.entityID] = 0
	m.damage[s.entityID] = 0

	s.sendDataLog(packet.CmdJoinMatchRes, message.JoinMatchRes(0, s.player.MatchID, m.settings.roomSetting, m.settings.roomSetting2, nil), "cmd=100 Training shared JoinMatchRes friend_dmg=1 no_skill=0")
	// Only send the new pawn to clients that can see the new player's current zone.
	for _, recv := range m.players {
		if recv == s || !m.trainingVisible(recv, s) {
			continue
		}
		recv.sendData(packet.CmdPlayerJoin, message.PlayerJoin(s.player, m.serverTick()))
	}
	s.sendDataLog(packet.CmdPlayerJoin, message.PlayerJoin(s.player, m.serverTick()), "cmd=101 Training shared self")
	s.sendDataLog(packet.CmdJoinMatchFinished, message.JoinMatchFinished(), "cmd=130 Training shared JoinMatchFinished")
	m.resendTrainingSkillJoin(s)

	s.sendDataLog(packet.CmdSyncRegionActivities,
		message.SyncRegionActivities([]string{}, "", "", "", message.RegionActivityPool{}),
		"cmd=176 Training SYNC_REGION_ACTIVITIES empty")
	m.bindAllTraining()
	m.sendTrainingPRI()
	m.broadcastTrainingAliveCount()
	log.Printf("[mm-udp] -> Training shared player admitted zone=range players=%d/%d %v", len(m.players), trainingMaxPlayers, s.remote)
}

func (s *session) startTrainingLoop() {
	if s.syncStarted {
		// The first session is not yet marked until here.
	}
	s.syncStarted = true
	go s.match.runTraining()
}

func (m *Match) runTraining() {
	defer func() {
		trainingSharedMu.Lock()
		if trainingShared == m {
			trainingShared = nil
		}
		trainingSharedMu.Unlock()
		m.ended = true
	}()
	m.matchStart = time.Now()
	m.initHP()
	if m.trainingRespawn == nil {
		m.trainingRespawn = make(map[uint32]time.Time)
	}
	t := time.NewTicker(100 * time.Millisecond)
	defer t.Stop()
	lastPRI := time.Time{}
	lastClock := time.Time{}
	for {
		select {
		case fn := <-m.mailbox:
			fn()
		case <-t.C:
			now := time.Now()
			if len(m.players) == 0 {
				return
			}
			// Unlike the old Training loop, also run the UDP disconnect sweep here.
			// Otherwise a force-closed client never sends cmd 191 and its pawn remains
			// in the shared Training roster forever.
			m.sweepDisconnects(now)
			if len(m.players) == 0 {
				return
			}
			m.stepTrainingRespawns(now)
			if now.Sub(lastPRI) >= 300*time.Millisecond {
				m.sendTrainingPRI()
				lastPRI = now
			}
			if now.Sub(lastClock) >= 500*time.Millisecond {
				m.streamTrainingClock()
				lastClock = now
			}
			m.streamMovement()
			for _, p := range m.players {
				p.stepSkill(now) // active-skill HoT + StopEffecting + cooldown RefreshCD (skill.go)
			}
		}
	}
}

func (m *Match) stepTrainingRespawns(now time.Time) {
	// Training deaths are explicit: the client enters pending-revive/spectator
	// state and sends REQUESTREVIVE (386/387) when the player presses "REVIVE".
	// Never auto-respawn from the server.
	for entity := range m.trainingRespawn {
		delete(m.trainingRespawn, entity)
	}
	_ = now
}

func (m *Match) streamTrainingClock() {
	tick := uint32(time.Since(m.matchStart).Seconds() / clientFixedDelta)
	pkt := &packet.Packet{SendOption: packet.SendUnreliable, Cmd: packet.CmdSyncServerTime, Flags: 0, Payload: message.SyncServerTime(tick)}
	for _, p := range m.players {
		if p.out != nil {
			p.out.send(pkt, "")
		}
	}
}

func (m *Match) trainingVisible(a, b *session) bool {
	if a == nil || b == nil || a == b {
		return a == b
	}
	if a.player.GameMode != 23 || b.player.GameMode != 23 || a.player.MapID != 7 || b.player.MapID != 7 {
		return false
	}
	// Shooting range is private. Social island and polygon are shared sessions.
	if a.trainingZone == trainingZoneRange || b.trainingZone == trainingZoneRange {
		return false
	}
	return a.trainingZone == b.trainingZone
}

func (m *Match) syncTrainingVisibility(s *session, oldZone byte) {
	for _, p := range m.players {
		if p == s || p.out == nil {
			continue
		}
		wasVisible := oldZone != trainingZoneRange && p.trainingZone == oldZone
		nowVisible := m.trainingVisible(p, s)
		if wasVisible && !nowVisible {
			// Remove the mover from the old shared zone on the other client.
			p.sendData(packet.CmdPlayerQuit, message.PlayerAlternateQuit(s.entityID))
			// Remove the old-zone player from the mover as well. This matters when
			// leaving polygon/social: the local client otherwise keeps a stale pawn.
			s.sendData(packet.CmdPlayerQuit, message.PlayerAlternateQuit(p.entityID))
		}
		if !wasVisible && nowVisible {
			// A transition into a shared zone must be symmetrical: both clients need
			// the PLAYER_JOIN, not merely a PRI bind. The previous implementation only
			// sent the mover to the existing player, which made two clients share the
			// server Match but still render separate worlds.
			p.sendData(packet.CmdPlayerJoin, message.PlayerJoin(s.player, m.serverTick()))
			s.sendData(packet.CmdPlayerJoin, message.PlayerJoin(p.player, m.serverTick()))
			// The new viewer missed this player's one-time inventory/equipment burst.
			// Resend it only to that viewer so held weapons and gloo-wall equipment are
			// immediately visible without changing the inventory state itself.
			p.sendData(packet.CmdSyncInventory, p.currentInventorySync())
			s.sendData(packet.CmdSyncInventory, s.currentInventorySync())
			p.resendAttachTo(s)
			s.resendAttachTo(p)
		}
	}
	m.bindAllTraining()
	m.sendTrainingPRI()
}
func (m *Match) bindAllTraining() {
	for _, recv := range m.players {
		entries := []message.BindEntry{{RepID: recv.repID, EntityType: message.BindEntityPlayer, EntityGameID: recv.entityID}}
		for _, other := range m.players {
			if other != recv && m.trainingVisible(recv, other) {
				entries = append(entries, message.BindEntry{RepID: other.repID, EntityType: message.BindEntityPlayer, EntityGameID: other.entityID})
			}
		}
		recv.sendData(packet.CmdBindPRI, message.BindPRI(entries))
	}
}

func (m *Match) sendTrainingPRI() {
	for _, recv := range m.players {
		if recv.out != nil {
			recv.sendVar(packet.CmdPRISync, m.priPayload(), 1)
		}
	}
}

func (m *Match) broadcastTrainingAliveCount() {
	// Training GRI field 0 is ETRAININGGAME_ZONE_PLAYERCOUNT. The 1.69.1
	// replication pool uses the same compact type/field/value tuple format as CS GRI.
	// Send the number of currently alive players in the viewer's shared zone.
	for _, recv := range m.players {
		if recv.out == nil {
			continue
		}
		count := 0
		if recv.trainingZone != trainingZoneRange {
			for _, p := range m.players {
				if p.trainingZone == recv.trainingZone && m.lifeOf(p.entityID) == lifeAlive {
					count++
				}
			}
		}
		payload := message.ReplicationBlock([]message.RepEntry{{Type: message.RepU8, Field: 0, Value: uint64(count)}})
		wire := frameVar(packet.CmdGRISync, payload, recv.key)
		recv.out.sendRaw(wire)
	}
	log.Printf("[mm-udp] Training alive/shared-zone count updated players=%d/%d", len(m.players), trainingMaxPlayers)
}

// ensureTrainingGloo grants the Training ice-wall stack without touching CS/BR state.
// DataID 1201 is the same Building slot item used by the normal gloo implementation;
// cmd 174 is the inventory-sync path the Training client already consumes.
func (s *session) ensureTrainingGloo(target uint32) {
	if s == nil || s.match == nil || target == 0 {
		return
	}
	uid, current := s.glooCount()
	if current >= target {
		// A stale client reconnect can retain the inventory stack while losing the
		// Building-slot equipment entry. Re-assert the slot instead of returning.
		hasBuilding := false
		for _, e := range s.equipment {
			if e.Slot == message.SlotBuilding && e.Unique == uid {
				hasBuilding = true
				break
			}
		}
		if !hasBuilding && uid != 0 {
			s.setEquip(message.SlotBuilding, glooDataID, uid)
			s.sendData(packet.CmdSyncInventory, s.currentInventorySync())
			s.sendVar(packet.CmdPRISync, s.match.priPayload(), 1)
		}
		return
	}
	grant := &message.ShopItem{ItemID: glooDataID}
	before := s.equipSnapshot()
	_, _, _, outgoing, attachEquips := s.addPurchasedItem(grant, target-current)
	s.sendData(packet.CmdSyncInventory, s.currentInventorySync())
	s.sendAttachEquips(attachEquips)
	s.broadcastEquipDiff(before)
	if len(outgoing) > 0 {
		s.dropOverriddenAfterEquip(outgoing)
	}
	s.sendVar(packet.CmdPRISync, s.match.priPayload(), 1)
	log.Printf("[mm-udp] Training icewall dispenser -> entity=%#x gloo=%d", s.entityID, target)
}

// ensureTrainingPolygonLoadout applies the Training polygon defaults exactly once.
// A player who explicitly selected a firearm from the rack keeps that choice; otherwise
// the first transition into the polygon receives Desert Eagle + M1887 and 3 gloo walls.
func (s *session) ensureTrainingPolygonLoadout() {
	if s == nil || s.match == nil || !s.match.training || s.player.GameMode != 23 || s.player.MapID != 7 {
		return
	}
	if !s.trainingWeaponChosen {
		s.grantTrainingStarterWeapons()
		s.trainingWeaponChosen = true
		log.Printf("[mm-udp] Training polygon fallback loadout ent=%#x DesertEagle=9 M1887=41 %v", s.entityID, s.remote)
	}
	s.ensureTrainingGloo(3)
}

// handleTrainingPortal handles Training portal interactions (cmd 330).
// The client request identifies the portal object, but does not move itself until the
// server authoritatively changes zone + position. We use the two portal ids observed
// live. Portal 1001 goes to the Social Zone; 1002 goes to the polygon.
// Portals 1009 and 1012 lead to the Gloo Wall and grenade practice areas.
func (s *session) handleTrainingPortal(p *packet.Packet) {
	if s.player.GameMode != 23 || s.player.MapID != 7 || s.match == nil {
		return
	}
	if len(p.Payload) < 9 {
		log.Printf("[mm-udp] Training portal short payload=%x %v", p.Payload, s.remote)
		return
	}
	entity := uint32(p.Payload[0]) | uint32(p.Payload[1])<<8 | uint32(p.Payload[2])<<16 | uint32(p.Payload[3])<<24
	portalID := uint32(p.Payload[4]) | uint32(p.Payload[5])<<8 | uint32(p.Payload[6])<<16 | uint32(p.Payload[7])<<24

	var dest message.Vec3
	var zone byte
	switch portalID {
	case 1001:
		// We already live-confirmed 0/10/0 as the Ferris-wheel / boardwalk Social Zone.
		dest = message.Vec3{X: 0, Y: 10, Z: 0}
		zone = 1
	case 1002:
		// Polygon: approximately 25m left and 35m forward from the zone origin.
		dest = randomTrainingPolygonSpawn()
		zone = trainingZonePolygon
	case 1009:
		// Gloo Wall practice room from level41 scene analysis.
		dest = message.Vec3{X: 0, Y: -180, Z: -200}
		zone = trainingZoneGloo
	case 1012:
		// Grenade practice area from level41 scene analysis.
		dest = message.Vec3{X: 200, Y: -360, Z: 0}
		zone = trainingZoneGrenade
	default:
		// Ids without a mapped destination yet (1011 seen live) used to be dropped, so
		// the player stood in the portal and nothing happened. Send them to the Social
		// Zone so every portal moves the player; log the id to map it properly later.
		log.Printf("[mm-udp] Training portal entity=%#x unmapped portal=%d state=%d -> Social Zone %v", entity, portalID, p.Payload[8], s.remote)
		dest = message.Vec3{X: 0, Y: 10, Z: 0}
		zone = 1
	}

	oldZone := s.trainingZone
	s.trainingZone = zone
	s.playerPos = dest
	if zone == trainingZonePolygon {
		s.ensureTrainingPolygonLoadout()
	}
	s.match.syncTrainingVisibility(s, oldZone)
	s.match.tpSeq++
	seq := s.match.tpSeq
	s.sendDataLog(packet.CmdTeleport,
		message.ForceTeleport(s.entityID, seq, dest, message.Vec3{X: 0, Y: 0, Z: 1}, 0),
		fmt.Sprintf("cmd=145 Training portal=%d -> zone=%d pos=(%.1f,%.1f,%.1f)", portalID, zone, dest.X, dest.Y, dest.Z))
	s.match.sendTrainingPRI()
	s.match.broadcastTrainingAliveCount()
	log.Printf("[mm-udp] Training portal entity=%#x portal=%d old-zone=%d -> zone=%d pos=(%.1f,%.1f,%.1f) %v",
		entity, portalID, oldZone, zone, dest.X, dest.Y, dest.Z, s.remote)
}

type trainingShopEntry struct {
	ID       uint32
	Category uint32
}

func (s *session) handleTrainingEnterShop(p *packet.Packet) {
	if s.player.GameMode != 23 || s.player.MapID != 7 {
		return
	}
	if len(p.Payload) < 9 {
		log.Printf("[mm-udp] Training shop short payload=%x %v", p.Payload, s.remote)
		return
	}
	entity := binary.LittleEndian.Uint32(p.Payload[0:4])
	shopID := binary.LittleEndian.Uint32(p.Payload[4:8])
	enter := p.Payload[8]
	log.Printf("[mm-udp] Training SHOP-ENTER cmd=334 case=%d entity=%#x enter=%d len=%d payload=%x %v",
		shopID, entity, enter, len(p.Payload), p.Payload, s.remote)
	if enter == 0 {
		return
	}

	var items []trainingShopEntry
	switch shopID {
	case 1001: // Weapon crate: Firearms categorized by WeaponTable column 15 (type)
		items = []trainingShopEntry{
			// Rifles & LMGs & Marksman (Category 0)
			{ID: 2, Category: 0},  // M4A1
			{ID: 6, Category: 0},  // AK
			{ID: 11, Category: 0}, // M14
			{ID: 12, Category: 0}, // SCAR
			{ID: 14, Category: 0}, // GROZA
			{ID: 18, Category: 0}, // SKS
			{ID: 19, Category: 0}, // M249
			{ID: 24, Category: 0}, // FAMAS
			{ID: 26, Category: 0}, // SVD
			{ID: 28, Category: 0}, // XM8
			{ID: 30, Category: 0}, // M60
			{ID: 37, Category: 0}, // AN94
			{ID: 39, Category: 0}, // Plasma Gun
			{ID: 44, Category: 0}, // AUG
			{ID: 45, Category: 0}, // ParaFAL
			{ID: 46, Category: 0}, // Woodpecker
			{ID: 80, Category: 0}, // Kingfisher
			{ID: 89, Category: 0}, // AC80

			// Snipers (Category 1)
			{ID: 4, Category: 1},  // AWM
			{ID: 21, Category: 1}, // Kar98k
			{ID: 64, Category: 1}, // M82B

			// Pistols (Category 2)
			{ID: 3, Category: 2},  // USP
			{ID: 9, Category: 2},  // Desert Eagle
			{ID: 10, Category: 2}, // G18
			{ID: 20, Category: 2}, // M1873
			{ID: 25, Category: 2}, // M500
			{ID: 38, Category: 2}, // Treatment Gun
			{ID: 47, Category: 2}, // Hand Cannon
			{ID: 49, Category: 2}, // FF Knife
			{ID: 82, Category: 2}, // Mini Uzi

			// Melee (Category 3)
			{ID: 1, Category: 3},  // Fist
			{ID: 16, Category: 3}, // Pan
			{ID: 17, Category: 3}, // Machete
			{ID: 27, Category: 3}, // Baseball Bat
			{ID: 40, Category: 3}, // Katana
			{ID: 58, Category: 3}, // Scythe

			// Shotguns (Category 4)
			{ID: 5, Category: 4},  // M1014
			{ID: 31, Category: 4}, // SPAS12
			{ID: 41, Category: 4}, // M1887
			{ID: 86, Category: 4}, // MAG-7

			// SMGs (Category 6)
			{ID: 7, Category: 6},  // UMP
			{ID: 8, Category: 6},  // MP5
			{ID: 13, Category: 6}, // VSS
			{ID: 15, Category: 6}, // MP40
			{ID: 32, Category: 6}, // P90
			{ID: 34, Category: 6}, // CG15
			{ID: 43, Category: 6}, // Thompson
			{ID: 73, Category: 6}, // Vector

			// Bow & Launchers (Category 8)
			{ID: 22, Category: 8}, // Crossbow
			{ID: 23, Category: 8}, // M79
		}
	case 1002: // Armor & Attachments crate
		items = []trainingShopEntry{
			// Armour & Helmets (Category 10)
			{ID: 301, Category: 10}, // Vest Lv1
			{ID: 302, Category: 10}, // Vest Lv2
			{ID: 303, Category: 10}, // Vest Lv3
			{ID: 309, Category: 10}, // Vest Lv4
			{ID: 304, Category: 10}, // Helmet Lv1
			{ID: 305, Category: 10}, // Helmet Lv2
			{ID: 306, Category: 10}, // Helmet Lv3
			{ID: 310, Category: 10}, // Helmet Lv4
			{ID: 106, Category: 10}, // Repair Kit

			// Attachments: Muzzles & Silencers (Category 11)
			{ID: 501, Category: 11}, // Muzzle Lv1
			{ID: 502, Category: 11}, // Muzzle Lv2
			{ID: 503, Category: 11}, // Muzzle Lv3
			{ID: 504, Category: 11}, // Silencer

			// Magazines (Category 13)
			{ID: 511, Category: 13}, // Magazine Lv1
			{ID: 512, Category: 13}, // Magazine Lv2
			{ID: 513, Category: 13}, // Magazine Lv3
			{ID: 516, Category: 13}, // Double Magazine

			// Foregrips (Category 14)
			{ID: 521, Category: 14}, // Foregrip Lv1
			{ID: 522, Category: 14}, // Foregrip Lv2
			{ID: 523, Category: 14}, // Foregrip Lv3
			{ID: 524, Category: 14}, // Bipod

			// Sights & Scopes (Category 15)
			{ID: 532, Category: 15}, // Red Dot Sight
			{ID: 533, Category: 15}, // Holographic Sight
			{ID: 534, Category: 15}, // 2x Scope
			{ID: 535, Category: 15}, // 4x Scope
			{ID: 536, Category: 15}, // 8x Scope
			{ID: 537, Category: 15}, // Thermal Scope

			// Stocks (Category 16)
			{ID: 541, Category: 16}, // Stock Lv1
			{ID: 542, Category: 16}, // Stock Lv2
			{ID: 543, Category: 16}, // Stock Lv3

			// Backpacks (Category 17)
			{ID: 121, Category: 17}, // Backpack Lv1
			{ID: 122, Category: 17}, // Backpack Lv2
			{ID: 123, Category: 17}, // Backpack Lv3
		}
	case 1003: // Throwables & Utility crate
		items = []trainingShopEntry{
			// Grenades (Category 20)
			{ID: 601, Category: 20},  // Frag Grenade
			{ID: 602, Category: 20},  // Smoke Grenade
			{ID: 603, Category: 20},  // Flashbang

			// Gloo Wall (Category 21)
			{ID: 1201, Category: 21}, // Gloo Wall

			// Medkits & Healing (Category 22)
			{ID: 201, Category: 22},  // Medkit
			{ID: 203, Category: 22},  // Inhaler
			{ID: 204, Category: 22},  // Super Medkit
		}
	default:
		// Full fallback catalogue
		items = []trainingShopEntry{
			{ID: 2, Category: 0}, {ID: 6, Category: 0}, {ID: 12, Category: 0}, {ID: 14, Category: 0},
			{ID: 4, Category: 1}, {ID: 21, Category: 1},
			{ID: 9, Category: 2}, {ID: 10, Category: 2},
			{ID: 16, Category: 3}, {ID: 27, Category: 3},
			{ID: 5, Category: 4}, {ID: 41, Category: 4},
			{ID: 7, Category: 6}, {ID: 8, Category: 6}, {ID: 15, Category: 6},
			{ID: 302, Category: 10}, {ID: 303, Category: 10}, {ID: 305, Category: 10}, {ID: 306, Category: 10},
			{ID: 106, Category: 10}, {ID: 601, Category: 20}, {ID: 1201, Category: 21},
		}
	}

	// 1. Send Cmd 323 (RUDP_TRAINING_SHOWSHOPLIST, packet type 6766, FGMIKGFGNJH)
	// Wire format: [entity: u32][shopID: u32][count: u16] then count x HOHGGABAMLM (13 bytes):
	//   [itemID: u32][price: 0 u32][category: u32][is_new: bool]
	// The bool is a visibility flag, not "is new": with false the client hides every
	// item. Category 0 is the client's NEW shelf, so real shelves start at 1.
	open := &message.Writer{}
	open.U32(entity)
	open.U32(shopID)
	open.U16(uint16(len(items)))
	for _, it := range items {
		open.U32(it.ID)
		open.U32(0) // Free in training
		open.U32(it.Category + 1)
		open.Bool(true)
	}
	s.sendDataLog(packet.CmdTrainingShowShop, open.B,
		fmt.Sprintf("cmd=323 Training ShowShop case=%d items=%d", shopID, len(items)))

	// 2. Send Cmd 322 (RUDP_TRAINING_EXCHANGESHOPLIST, packet type 6765, JJCMOANNCOP)
	// Wire format: [entity: u32][shopID: u32][count: u16] then count x DPLLONDLNOL (20 bytes):
	//   [itemID: u32][price: 0 u32][category: u32][extra: 0 u32][u16_1: 0 u16][u16_2: 0 u16]
	catalog := &message.Writer{}
	catalog.U32(entity)
	catalog.U32(shopID)
	catalog.U16(uint16(len(items)))
	for _, it := range items {
		catalog.U32(it.ID)
		catalog.U32(0) // Price
		catalog.U32(it.Category + 1)
		catalog.U32(0) // Extra
		catalog.U16(0)
		catalog.U16(0)
	}
	s.sendDataLog(packet.CmdTrainingExchangeShop, catalog.B,
		fmt.Sprintf("cmd=322 Training ExchangeShop case=%d items=%d", shopID, len(items)))

	// If player currently holds no weapons, also grant starter guns so they're never empty
	if shopID == 1001 && len(s.weapons) == 0 {
		s.grantTrainingStarterWeapons()
	}

	log.Printf("[mm-udp] Training SHOP-OPEN OK entity=%#x case=%d items=%d %v",
		entity, shopID, len(items), s.remote)
}

// handleTrainingAddInventory handles cmd 326 emitted when the player taps "OBTAIN" in
// the Training shop or rack. Live payload: [entity:u32][itemID:u32][count:u32][flag:u8].
func (s *session) handleTrainingAddInventory(p *packet.Packet) {
	if s.player.GameMode != 23 || s.player.MapID != 7 || s.match == nil {
		return
	}
	if len(p.Payload) < 8 {
		log.Printf("[mm-udp] Training add-inventory short payload=%x %v", p.Payload, s.remote)
		return
	}
	entity := binary.LittleEndian.Uint32(p.Payload[0:4])
	rawID := binary.LittleEndian.Uint32(p.Payload[4:8])
	qty := uint32(1)
	if len(p.Payload) >= 12 {
		qty = binary.LittleEndian.Uint32(p.Payload[8:12])
		if qty == 0 {
			qty = 1
		}
	}
	flag := byte(0)
	if len(p.Payload) >= 13 {
		flag = p.Payload[12]
	}

	itemID := rawID
	// If rawID is a rack slot (1001..3008), translate through trainingRackWeapon
	if mapped, ok := trainingRackWeapon[rawID]; ok {
		itemID = uint32(mapped)
	}

	if entity != s.entityID {
		entity = s.entityID
	}

	s.trainingWeaponChosen = true
	before := s.equipSnapshot()

	// Handle Armor / Helmet / Backpack / Attachment / Weapon
	if slot, isArmor := armorSlot[itemID]; isArmor {
		s.equipArmor(itemID, slot)
	} else if itemID >= 101 && itemID <= 104 { // Rack vest
		vestData := uint32(301) + uint32(itemID-101)
		if itemID == 104 {
			vestData = 309
		}
		s.equipArmor(vestData, message.SlotVest)
	} else if itemID >= 111 && itemID <= 114 { // Rack helmet
		helmetData := uint32(304) + uint32(itemID-111)
		if itemID == 114 {
			helmetData = 310
		}
		s.equipArmor(helmetData, message.SlotHelmet)
	} else if itemID >= 121 && itemID <= 123 { // Rack backpack
		s.backpack = int(itemID - 120)
	} else {
		// Weapon / Throwable / Attachment / Consumable
		item := &message.ShopItem{ItemID: itemID}
		if _, ok := weaponAmmo[itemID]; ok {
			item.Filter = 1
		} else if itemID == 601 || itemID == 602 || itemID == 603 || itemID == 1201 || itemID == 801 {
			item.Filter = shopFilterThrowable
			if itemID == 1201 && qty < 10 {
				qty = 10 // grant 10 gloo walls in training
			} else if qty < 5 {
				qty = 5 // grant 5 grenades
			}
		} else if _, ok := armorSlot[itemID]; ok {
			item.Filter = 2
		}

		_, attach, _, outgoing, attachEquips := s.addPurchasedItem(item, qty)
		if slot, isArmor := armorSlot[itemID]; isArmor {
			s.equipArmor(itemID, slot)
		}
		if len(attachEquips) > 0 {
			s.sendAttachEquips(attachEquips)
		}
		if len(outgoing) > 0 {
			s.dropOverriddenAfterEquip(outgoing)
		}
		_ = attach
	}

	// Always sync inventory & equipment state so character visuals and UI reflect the acquisition
	body := s.currentInventorySync()
	s.match.broadcastData(packet.CmdSyncInventory, body,
		fmt.Sprintf("cmd=174 Training add item=%d x%d", itemID, qty))
	s.broadcastEquipDiff(before)
	s.sendVar(packet.CmdPRISync, s.match.priPayload(), 1)

	log.Printf("[mm-udp] Training add-inventory OK entity=%#x item=%d (raw=%d) qty=%d flag=%d %v",
		entity, itemID, rawID, qty, flag, s.remote)

	// Send purchase success reply (cmd 324, 8 bytes: [entity u32][itemID u32])
	buySuccess := make([]byte, 8)
	binary.LittleEndian.PutUint32(buySuccess[0:4], s.entityID)
	binary.LittleEndian.PutUint32(buySuccess[4:8], itemID)
	s.sendDataLog(packet.CmdTrainingShopItemBuySuccess, buySuccess,
		fmt.Sprintf("cmd=324 Training buy success item=%d", itemID))
}

// handleTrainingRequestRevive handles the Training HUD's "REVIVE" action.
// The 1.69.1 protocol exposes both REQUESTREVIVE (386) and
// REQUESTREVIVEWITHLOCATION (387). For the private server both are treated as
// an explicit self-revive: the player is moved to a random polygon spawn point,
// restored to 200 HP, and the existing pawn is revived with cmd 388.
func (s *session) handleTrainingRequestRevive(p *packet.Packet) {
	if s.player.GameMode != 23 || s.player.MapID != 7 || s.match == nil {
		return
	}
	if s.match.lifeOf(s.entityID) == lifeAlive && s.match.entityHP(s.entityID) > 0 {
		return
	}

	// A dead player can only revive themselves from the Training pending-revive
	// state. Never allow a client to revive another entity by putting an ID in the
	// opaque request payload.
	oldZone := s.trainingZone
	setTrainingPolygonSpawn(s)
	s.trainingZone = trainingZonePolygon
	s.observing = 0
	delete(s.match.trainingRespawn, s.entityID)
	s.match.life[s.entityID] = lifeAlive
	s.match.hp[s.entityID] = 200
	delete(s.match.knock, s.entityID)
	delete(s.match.rescues, s.entityID)

	s.match.syncTrainingVisibility(s, oldZone)
	s.match.broadcastData(packet.CmdNotifyRevive,
		message.NotifyRevive(s.entityID, s.player.SpawnPos, yawByte(s.player.SpawnFace)),
		fmt.Sprintf("cmd=388 Training self-revive cmd=%d ent=%#x pos=(%.1f,%.1f,%.1f)", p.Cmd, s.entityID,
			s.player.SpawnPos.X, s.player.SpawnPos.Y, s.player.SpawnPos.Z))
	s.match.resendTrainingSkillJoin(s)

	s.match.sendTrainingPRI()
	s.match.broadcastTrainingAliveCount()
	log.Printf("[mm-udp] Training explicit revive cmd=%d entity=%#x -> random polygon spawn (%.1f,%.1f,%.1f) %v",
		p.Cmd, s.entityID, s.player.SpawnPos.X, s.player.SpawnPos.Y, s.player.SpawnPos.Z, s.remote)
}

// handleTrainingQuitZone handles the Training HUD's return/leave-zone button (cmd 321).
// Live payload is [entity u32][zone u8]. Returning from Social/Combat should put the
// player back into the main shooting-range hall, whose working spawn is 66/12/15.
func (s *session) handleTrainingQuitZone(p *packet.Packet) {
	if s.player.GameMode != 23 || s.player.MapID != 7 || s.match == nil {
		return
	}
	if len(p.Payload) < 5 {
		log.Printf("[mm-udp] Training quit-zone short payload=%x %v", p.Payload, s.remote)
		return
	}
	entity := uint32(p.Payload[0]) | uint32(p.Payload[1])<<8 | uint32(p.Payload[2])<<16 | uint32(p.Payload[3])<<24
	fromZone := p.Payload[4]
	dest := message.Vec3{X: 66, Y: 12, Z: 15}
	oldZone := s.trainingZone
	wasDead := s.match.lifeOf(s.entityID) != lifeAlive || s.match.entityHP(s.entityID) == 0
	if wasDead {
		delete(s.match.trainingRespawn, s.entityID)
		s.observing = 0
		s.match.life[s.entityID] = lifeAlive
		s.match.hp[s.entityID] = 200
	}
	s.trainingZone = trainingZoneRange
	s.playerPos = dest
	s.match.syncTrainingVisibility(s, oldZone)
	if wasDead {
		s.sendData(packet.CmdNotifyRevive, message.NotifyRevive(s.entityID, dest, yawByte(message.Vec3{X: 0, Y: 0, Z: 1})))
	}
	s.match.tpSeq++
	seq := s.match.tpSeq
	s.sendDataLog(packet.CmdTeleport,
		message.ForceTeleport(s.entityID, seq, dest, message.Vec3{X: 0, Y: 0, Z: 1}, 0),
		fmt.Sprintf("cmd=145 Training return from zone=%d -> range pos=(%.1f,%.1f,%.1f)", fromZone, dest.X, dest.Y, dest.Z))
	s.match.sendTrainingPRI()
	log.Printf("[mm-udp] Training quit-zone entity=%#x from=%d -> zone=3 pos=(%.1f,%.1f,%.1f) %v",
		entity, fromZone, dest.X, dest.Y, dest.Z, s.remote)
}
