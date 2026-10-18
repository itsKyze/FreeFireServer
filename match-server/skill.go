package main

import (
	"encoding/binary"
	"fmt"
	"log"
	"math"
	"time"

	"libmadoka/match-server/packet"
)

// ESkillSyncStatus constants from Free Fire protocol (enum IAJPAFDOPII)
const (
	SkillSyncStartCasting   uint32 = 0
	SkillSyncStartEffecting uint32 = 1 // Skill active: plays aura effect + starts client visual timer
	SkillSyncStopEffecting  uint32 = 2 // Skill ended: switches UI icon from ACTIVE to COOLDOWN
	SkillSyncBanActiveSkill uint32 = 3 // Disabled
	SkillSyncRefreshCD      uint32 = 4 // Cooldown reset: switches UI icon from COOLDOWN to READY
)

// SkillState defines the canonical state machine of an active skill.
type SkillState uint8

const (
	SkillStateReady    SkillState = 0 // Usable, normal icon, button enabled
	SkillStateCasting  SkillState = 1 // Pressed, cast animation
	SkillStateActive   SkillState = 2 // Active aura, effect applying
	SkillStateCooldown SkillState = 3 // Effect ended, radial cooldown running
)

func (st SkillState) String() string {
	switch st {
	case SkillStateReady:
		return "READY"
	case SkillStateCasting:
		return "CASTING"
	case SkillStateActive:
		return "ACTIVE"
	case SkillStateCooldown:
		return "COOLDOWN"
	default:
		return "UNKNOWN"
	}
}

// SkillRejectReason defines why a skill request was declined.
type SkillRejectReason string

const (
	RejectNone           SkillRejectReason = ""
	RejectNotEquipped    SkillRejectReason = "NOT_EQUIPPED"
	RejectNotActiveSkill SkillRejectReason = "NOT_ACTIVE_SKILL"
	RejectOnCooldown     SkillRejectReason = "ON_COOLDOWN"
	RejectAlreadyActive  SkillRejectReason = "ALREADY_ACTIVE"
	RejectPlayerDead     SkillRejectReason = "PLAYER_DEAD"
	RejectNoMatch        SkillRejectReason = "NO_MATCH"
	RejectInvalidPacket  SkillRejectReason = "INVALID_PACKET"
	RejectDuplicate      SkillRejectReason = "DUPLICATE_REQUEST"
	RejectUnknownSkill   SkillRejectReason = "UNKNOWN_SKILL"
)

// ActiveSkillState holds the full authoritative state of a player's active skill.
type ActiveSkillState struct {
	SkillID         uint32
	SlotID          int32
	State           SkillState
	ActivatedAt     time.Time
	EffectEndsAt    time.Time
	CooldownEndsAt  time.Time
	DurationMs      int
	CooldownMs      int
	HealFlat        int
	HealPerSec      int
	SpeedBoost      bool
	LastHealTick    time.Time
	LastSequence    uint16
	Version         uint64
	OriginalPayload []byte
}

// SkillActivationResult represents the outcome of an activation request.
type SkillActivationResult struct {
	Accepted bool
	Reason   SkillRejectReason
	State    SkillState
	SkillID  uint32
}

// skillDef defines the authoritative properties of a character skill.
type skillDef struct {
	name       string
	active     bool // true = active skill (usable via button), false = passive skill
	durationMs int  // how long effect lasts (ms); 0 = instant
	cooldownMs int  // cooldown AFTER effect ends (ms)
	healFlat   int  // immediate HP gain on use
	healPerSec int  // HP/sec healed during duration
	speedBoost bool
}

// skillDB maps Free Fire skillID → skillDef.
// Canonical database covering active and passive character skills.
var skillDB = map[uint32]skillDef{
	// ── ACTIVE SKILLS ───────────────────────────────────────────────────────────

	// Alok — Drop the Beat (heals 5 HP/s for 10 s, 45 s CD, 15% speed boost)
	2006: {name: "Alok (Drop the Beat)", active: true, durationMs: 10000, cooldownMs: 45000, healPerSec: 5, speedBoost: true},
	4706: {name: "Alok Awakened", active: true, durationMs: 10000, cooldownMs: 45000, healPerSec: 5, speedBoost: true},

	// Chrono — Time Turner (force field barrier, 6 s duration, 110 s CD)
	3006: {name: "Chrono (Time Turner)", active: true, durationMs: 6000, cooldownMs: 110000},
	3406: {name: "Chrono Variant", active: true, durationMs: 6000, cooldownMs: 110000},
	3456: {name: "Chrono Max", active: true, durationMs: 6000, cooldownMs: 110000},

	// Skyler — Riptide Rhythm (sonic wave, heals 25 HP, 40 s CD; instant blast)
	3206: {name: "Skyler (Riptide Rhythm)", active: true, durationMs: 1000, cooldownMs: 40000, healFlat: 25},
	2206: {name: "Skyler Variant", active: true, durationMs: 1000, cooldownMs: 40000, healFlat: 25},

	// Steffie — Painted Refuge (graffiti area, 15 s, 60 s CD, heals 15 HP)
	2306: {name: "Steffie (Painted Refuge)", active: true, durationMs: 15000, cooldownMs: 60000, healFlat: 15},
	8006: {name: "Steffie Variant", active: true, durationMs: 15000, cooldownMs: 60000, healFlat: 15},

	// Xayne — Xtreme Encounter (instant burst 80 HP, 12 s, 75 s CD)
	3306:  {name: "Xayne (Xtreme Encounter)", active: true, durationMs: 12000, cooldownMs: 75000, healFlat: 80},
	12006: {name: "Xayne Variant", active: true, durationMs: 12000, cooldownMs: 75000, healFlat: 80},

	// Dimitri — Healing Heartbeat (heals 5 HP/s for 12 s, 60 s CD)
	3606:  {name: "Dimitri (Healing Heartbeat)", active: true, durationMs: 12000, cooldownMs: 60000, healPerSec: 5},
	13006: {name: "Dimitri Variant", active: true, durationMs: 12000, cooldownMs: 60000, healPerSec: 5},

	// Kenta — Swordsman's Wrath (frontal barrier shield, 5 s, 70 s CD)
	4106:  {name: "Kenta (Swordsman's Wrath)", active: true, durationMs: 5000, cooldownMs: 70000},
	15006: {name: "Kenta Variant", active: true, durationMs: 5000, cooldownMs: 70000},

	// Tatsuya — Rebel Rush (rapid sprint dash, 0.5 s, 45 s CD)
	4306:  {name: "Tatsuya (Rebel Rush)", active: true, durationMs: 500, cooldownMs: 45000, speedBoost: true},
	18006: {name: "Tatsuya Variant", active: true, durationMs: 500, cooldownMs: 45000, speedBoost: true},

	// Santino — Shape Splitter (spawn mannequin, 12 s, 80 s CD)
	4506:  {name: "Santino (Shape Splitter)", active: true, durationMs: 12000, cooldownMs: 80000},
	19006: {name: "Santino Variant", active: true, durationMs: 12000, cooldownMs: 80000},

	// Orion — Crimson Crush (crimson shield, 3 s, 30 s CD, 10 HP/s)
	4606:  {name: "Orion (Crimson Crush)", active: true, durationMs: 3000, cooldownMs: 30000, healPerSec: 10},
	21006: {name: "Orion Variant Legacy", active: true, durationMs: 3000, cooldownMs: 30000, healPerSec: 10},

	// Iris — Wall Brawl (track and penetrate gloo walls, 15 s, 60 s CD)
	4806:  {name: "Iris (Wall Brawl)", active: true, durationMs: 15000, cooldownMs: 60000},
	17006: {name: "Iris Variant", active: true, durationMs: 15000, cooldownMs: 60000},

	// A124 — Thrill of Battle (disable enemy skills, 1 s burst, 50 s CD, heal 50 HP)
	1906: {name: "A124 (Thrill of Battle)", active: true, durationMs: 1000, cooldownMs: 50000, healFlat: 50},
	1406: {name: "A124 Variant", active: true, durationMs: 1000, cooldownMs: 50000, healFlat: 50},

	// Wukong — Camouflage (bush disguise, 15 s, 200 s CD, downing enemy resets CD)
	606: {name: "Wukong (Camouflage)", active: true, durationMs: 15000, cooldownMs: 200000},

	// K (Captain Booyah) — Master of All (heals 4 HP/s for 6 s, 25 s CD)
	3706:  {name: "K (Captain Booyah)", active: true, durationMs: 6000, cooldownMs: 25000, healPerSec: 4},
	14006: {name: "K Variant", active: true, durationMs: 6000, cooldownMs: 25000, healPerSec: 4},

	// Clu — Tracing Steps (reveals non-prone enemies, 10 s, 50 s CD)
	2706: {name: "Clu (Tracing Steps)", active: true, durationMs: 10000, cooldownMs: 50000},
	9006: {name: "Clu Variant", active: true, durationMs: 10000, cooldownMs: 50000},

	// Ignis — Flame Mirage (screen fire wall, 8 s, 60 s CD)
	5006: {name: "Ignis (Flame Mirage)", active: true, durationMs: 8000, cooldownMs: 60000},

	// Homer — Senses Shock (drone release, 1 s burst, 90 s CD)
	5106: {name: "Homer (Senses Shock)", active: true, durationMs: 1000, cooldownMs: 90000},
	5206: {name: "Homer Variant", active: true, durationMs: 1000, cooldownMs: 90000},

	// ── PASSIVE SKILLS (active = false) ─────────────────────────────────────────

	106:  {name: "Olivia (Healing Touch)", active: false},
	206:  {name: "Andrew (Armor Specialist)", active: false},
	306:  {name: "Ford (Iron Will)", active: false},
	406:  {name: "Kelly (Dash)", active: false},
	506:  {name: "Nikita (Firearms Expert)", active: false},
	706:  {name: "Misha (Afterburner)", active: false},
	806:  {name: "Maxim (Gluttony)", active: false},
	906:  {name: "Kla (Muay Thai)", active: false},
	1006: {name: "Paloma (Arms-dealing)", active: false},
	1106: {name: "Miguel (Crazy Slayer)", active: false},
	1206: {name: "Caroline (Agility)", active: false},
	1306: {name: "Antonio (Gangster's Spirit)", active: false},
	1506: {name: "Hayato (Bushido)", active: false},
	1606: {name: "Laura (Sharp Shooter)", active: false},
	1806: {name: "Rafael (Dead Silent)", active: false},
	2106: {name: "Notora (Racer's Blessing)", active: false},
	2406: {name: "Jota (Sustained Raids)", active: false},
	2506: {name: "Kapella (Healing Song)", active: false},
	2606: {name: "Luqueta (Hat Trick)", active: false},
	2806: {name: "Kelly The Swift", active: false},
	2906: {name: "Dasha (Partying On)", active: false},
	3106: {name: "Shirou (Damage Delivered)", active: false},
	3506: {name: "Thiva (Vital Vibes)", active: false},
	3806: {name: "Otho (Memory Mist)", active: false},
	3906: {name: "Leon (Buzzer Beater)", active: false},
	4006: {name: "Nairi (Ice Iron)", active: false},
	4206: {name: "J.Biebs (Silent Sentinel)", active: false},
	4406: {name: "Luna (Fight or Flight)", active: false},
	4807: {name: "Sonia (Nano Lifeshield)", active: false},
	4906: {name: "Suzy (Money Mark)", active: false},
}

// buildSkillStatePayload encodes the CmdSyncActiveSkillState (cmd 246) payload.
// Client packet class: GPBEINJKAFN (TypeDefIndex: 6588, 30 bytes wire format).
// Wire layout:
//   [entityID:  u32 LE] (bytes 0..3)
//   [skillID:   u32 LE] (bytes 4..7)
//   [status:    u32 LE] (bytes 8..11) IAJPAFDOPII enum: 0=StartCasting, 1=StartEffecting, 2=StopEffecting, 3=BanActiveSkill, 4=RefreshCoolDown
//   [paramFloat:f32 LE] (bytes 12..15) DOGNLFPPGPP: the client CurrentServerTime at which this
//                                       status began (see skillClock) — NOT a duration
//   [uintParam: u32 LE] (bytes 16..19) HNFNGENPNMP: 0
//   [intParam:  i32 LE] (bytes 20..23) FDCHFDKBAEN: phase index into ActiveSkillData.GetKeepingTime (0)
//   [paramFloat2:f32 LE] (bytes 24..27) JBFELFDJKIP: 0
//   [listCount: i16 LE] (bytes 28..29) DCFEPKHAHBE: 0 (empty list)
func buildSkillStatePayload(entityID uint32, skillID uint32, status uint32, paramFloat float32) []byte {
	buf := make([]byte, 30)
	binary.LittleEndian.PutUint32(buf[0:4], entityID)
	binary.LittleEndian.PutUint32(buf[4:8], skillID)
	binary.LittleEndian.PutUint32(buf[8:12], status)
	binary.LittleEndian.PutUint32(buf[12:16], math.Float32bits(paramFloat))
	return buf
}

// skillClock returns the client's GameFacade.CurrentServerTime for "now": seconds since the
// match clock anchor, on the same scale as serverTick/streamClock. The client's active-skill
// component (PFLCPEHBBLN) stores cmd 246's float as the status start time and derives the
// remaining effect as KeepingTime - (CurrentServerTime - start). Sending a duration here
// (e.g. 10) made every skill look like it started at match second 10, so it ended at once
// and the button stayed stuck.
func (m *Match) skillClock() float32 {
	if m == nil || m.matchStart.IsZero() {
		return 0
	}
	return float32(float64(m.serverTick()) * clientFixedDelta)
}

// buildStopSkillPayload encodes the CmdStopActiveSkill (cmd 245) payload.
// Canonical wire format: [entityID u32 LE][skillID u32 LE]
func buildStopSkillPayload(entityID uint32, skillID uint32) []byte {
	buf := make([]byte, 8)
	binary.LittleEndian.PutUint32(buf[0:], entityID)
	binary.LittleEndian.PutUint32(buf[4:], skillID)
	return buf
}

// parseSkillID extracts the active skill ID from an incoming client packet,
// checking both offset 0 and offset 4 for compatibility with all client packet layouts.
func parseSkillID(payload []byte, equippedID uint32) uint32 {
	if len(payload) < 4 {
		return equippedID
	}
	cand0 := binary.LittleEndian.Uint32(payload[0:4])
	var cand4 uint32
	if len(payload) >= 8 {
		cand4 = binary.LittleEndian.Uint32(payload[4:8])
	}

	// 1. Exact match with equipped active skill
	if cand0 == equippedID && cand0 != 0 {
		return cand0
	}
	if cand4 == equippedID && cand4 != 0 {
		return cand4
	}

	// 2. Same group as equipped active skill
	if sameSkillGroup(cand0, equippedID) {
		return cand0
	}
	if sameSkillGroup(cand4, equippedID) {
		return cand4
	}

	// 3. Known active skill in skillDB
	if def, ok := lookupSkill(cand0); ok && def.active {
		return cand0
	}
	if def, ok := lookupSkill(cand4); ok && def.active {
		return cand4
	}

	// 4. Any known skill in skillDB
	if _, ok := lookupSkill(cand0); ok {
		return cand0
	}
	if _, ok := lookupSkill(cand4); ok {
		return cand4
	}

	// 5. Value heuristic (skill range 100..99999)
	if cand0 >= 100 && cand0 < 100000 {
		return cand0
	}
	if cand4 >= 100 && cand4 < 100000 {
		return cand4
	}

	if equippedID != 0 {
		return equippedID
	}
	return cand0
}

// defaultActiveSkill is used for an active skill the lobby equipped in the active slot
// (slot 0) whose group is not in skillDB yet. The client only sends cmd 244 for an active
// skill, so accepting it with neutral timings keeps the button/cooldown cycle working
// instead of rejecting every press as UNKNOWN_SKILL. It grants no heal or speed effect.
var defaultActiveSkill = skillDef{name: "Equipped active skill", active: true, durationMs: 10000, cooldownMs: 15000}

// lookupSkill resolves a client skill ID to its definition. Free Fire encodes skills as
// group*100 + level (e.g. 2201 = group 22 level 1, 2206 = group 22 level 6) and the lobby
// sends the equipped level, while skillDB is keyed by one level per group. An exact match
// wins; otherwise any defined level of the same group is used.
func lookupSkill(id uint32) (skillDef, bool) {
	if id == 0 {
		return skillDef{}, false
	}
	if def, ok := skillDB[id]; ok {
		return def, true
	}
	group := id / 100
	if group == 0 {
		return skillDef{}, false
	}
	if def, ok := skillDB[group*100+6]; ok {
		return def, true
	}
	for lvl := uint32(1); lvl <= 99; lvl++ {
		if def, ok := skillDB[group*100+lvl]; ok {
			return def, true
		}
	}
	return skillDef{}, false
}

// sameSkillGroup reports whether two valid skill IDs (< 100000) are levels of the same
// character skill.
func sameSkillGroup(a, b uint32) bool {
	return a != 0 && b != 0 && a < 100000 && b < 100000 && a/100 == b/100
}

// broadcastAll relays a packet to every player in the match (including sender).
func (m *Match) broadcastAll(cmd uint16, payload []byte) {
	if m == nil {
		return
	}
	for _, p := range m.players {
		if p != nil && p.out != nil {
			p.out.send(&packet.Packet{
				SendOption: packet.SendReliable,
				Cmd:        cmd,
				Flags:      packet.FlagEncrypted,
				Payload:    payload,
			}, "")
		}
	}
}

// initSkillState configures the initial authoritative skill state when a session joins or loads.
func (s *session) initSkillState() {
	// Slot 0 of the lobby loadout is the active-skill slot (equiped_skills slot_id 0).
	var activeID uint32
	if len(s.player.Slots) > 0 {
		// Slot 0 is the active slot whatever skillDB says: some groups marked passive
		// there are active in this client build (Otho 3801 sends cmd 244).
		if v := s.player.Slots[0]; v > 0 && v < 100000 {
			activeID = v
		}
	}

	// Otherwise scan the remaining skill slots (< 100000) for a known active skill.
	if activeID == 0 {
		for _, slotVal := range s.player.Slots {
			if slotVal > 0 && slotVal < 100000 {
				if def, ok := lookupSkill(slotVal); ok && def.active {
					activeID = slotVal
					break
				}
			}
		}
	}

	// Keep an explicitly configured skill (tests / admin) if the loadout had none.
	if activeID == 0 && s.equippedActiveSkillID != 0 {
		activeID = s.equippedActiveSkillID
	}

	// Fallback to Alok (2006) only if the player has no active skill equipped at all
	if activeID == 0 {
		activeID = 2006
	}

	s.equippedActiveSkillID = activeID
	s.skillState = ActiveSkillState{
		SkillID: activeID,
		SlotID:  0,
		State:   SkillStateReady,
		Version: 1,
	}

	if s.match != nil && activeID != 0 {
		initPayload := buildSkillStatePayload(s.entityID, activeID, SkillSyncRefreshCD, 0)
		s.sendDataLog(packet.CmdSyncActiveSkillState, initPayload,
			fmt.Sprintf("cmd=246 init active skill=%d ready", activeID))
	}

	log.Printf("[SKILL_INIT] acc=%d ent=%#x equippedActiveSkill=%d state=READY",
		s.player.AccountID, s.entityID, s.equippedActiveSkillID)
}

// ActivateActiveSkill validates, activates, and replicates an active skill request.
func (s *session) ActivateActiveSkill(requestedSkillID uint32, seq uint16, rawPayload []byte) SkillActivationResult {
	now := time.Now()
	m := s.match

	// 1. Validate Match
	if m == nil {
		log.Printf("[SKILL_REJECTED] acc=%d ent=%#x reason=%s", s.player.AccountID, s.entityID, RejectNoMatch)
		return SkillActivationResult{Accepted: false, Reason: RejectNoMatch, State: s.skillState.State}
	}

	// 2. Validate Player Life State (Dead/Knocked players cannot use active skills)
	if m.lifeOf(s.entityID) != lifeAlive {
		log.Printf("[SKILL_REJECTED] acc=%d ent=%#x reason=%s (life=%d)",
			s.player.AccountID, s.entityID, RejectPlayerDead, m.lifeOf(s.entityID))
		return SkillActivationResult{Accepted: false, Reason: RejectPlayerDead, State: s.skillState.State}
	}

	// 3. Resolve Target Skill ID
	targetSkillID := requestedSkillID
	if targetSkillID == 0 {
		targetSkillID = s.equippedActiveSkillID
	}
	if targetSkillID == 0 && s.skillState.SkillID != 0 {
		targetSkillID = s.skillState.SkillID
	}

	// 4. Validate Skill Definition
	def, known := lookupSkill(targetSkillID)
	if !known && sameSkillGroup(targetSkillID, s.equippedActiveSkillID) {
		def, known = defaultActiveSkill, true
	}
	if !known {
		log.Printf("[SKILL_REJECTED] acc=%d ent=%#x skill=%d reason=%s",
			s.player.AccountID, s.entityID, targetSkillID, RejectUnknownSkill)
		return SkillActivationResult{Accepted: false, Reason: RejectUnknownSkill, State: s.skillState.State, SkillID: targetSkillID}
	}

	// 5. The client only sends cmd 244 for its active-slot skill, so a group skillDB
	// lists as passive but that matches the equipped active skill is trusted with
	// neutral timings instead of rejected (the button would never cycle otherwise).
	if !def.active && (sameSkillGroup(targetSkillID, s.equippedActiveSkillID) || s.equippedActiveSkillID == 0) {
		name := def.name
		def = defaultActiveSkill
		def.name = name
	}
	if !def.active {
		log.Printf("[SKILL_REJECTED] acc=%d ent=%#x skill=%d (%s) reason=%s",
			s.player.AccountID, s.entityID, targetSkillID, def.name, RejectNotActiveSkill)
		return SkillActivationResult{Accepted: false, Reason: RejectNotActiveSkill, State: s.skillState.State, SkillID: targetSkillID}
	}

	// 6. Idempotency & Duplicate Request Protection
	if seq > 0 && s.skillState.LastSequence == seq && s.skillState.State == SkillStateActive {
		log.Printf("[SKILL_DUPLICATE] acc=%d ent=%#x seq=%d ignored (already active)", s.player.AccountID, s.entityID, seq)
		return SkillActivationResult{Accepted: false, Reason: RejectDuplicate, State: s.skillState.State, SkillID: targetSkillID}
	}

	// In Training Ground, cap active skill cooldown at 10s so players can practice
	// and test skills without waiting 45s..200s between casts.
	cooldownMs := def.cooldownMs
	if m.training && cooldownMs > 10000 {
		cooldownMs = 10000
	}

	// 7. Validate State & Early Toggle / Cooldown
	if s.skillState.State == SkillStateActive {
		// Early toggle / cancel for sustained active skills:
		// Wukong (group 6), Orion (group 46, 210), Santino (group 45, 190), Steffie (group 23, 80).
		// If re-pressed after 400ms, cancel the active state early and transition to Cooldown.
		group := targetSkillID / 100
		isToggleSkill := group == 6 || group == 46 || group == 210 || group == 45 || group == 190 || group == 23 || group == 80
		if isToggleSkill && now.Sub(s.skillState.ActivatedAt) >= 400*time.Millisecond {
			log.Printf("[SKILL_TOGGLE_OFF] acc=%d ent=%#x skill=%d (%s) early cancelled by re-cast",
				s.player.AccountID, s.entityID, targetSkillID, def.name)
			s.handleStopActiveSkill(nil)
			return SkillActivationResult{Accepted: true, Reason: RejectNone, State: SkillStateCooldown, SkillID: targetSkillID}
		}

		if now.Before(s.skillState.EffectEndsAt) {
			log.Printf("[SKILL_REJECTED] acc=%d ent=%#x skill=%d reason=%s (active until %v)",
				s.player.AccountID, s.entityID, targetSkillID, RejectAlreadyActive, s.skillState.EffectEndsAt)
			return SkillActivationResult{Accepted: false, Reason: RejectAlreadyActive, State: s.skillState.State, SkillID: targetSkillID}
		}
	}

	if s.skillState.State == SkillStateCooldown {
		if now.Before(s.skillState.CooldownEndsAt) {
			rem := s.skillState.CooldownEndsAt.Sub(now)
			log.Printf("[SKILL_REJECTED] acc=%d ent=%#x skill=%d reason=%s (remaining: %.1fs)",
				s.player.AccountID, s.entityID, targetSkillID, RejectOnCooldown, rem.Seconds())
			return SkillActivationResult{Accepted: false, Reason: RejectOnCooldown, State: s.skillState.State, SkillID: targetSkillID}
		}
	}

	// 8. Execute Activation (READY -> ACTIVE)
	effectEnds := now.Add(time.Duration(def.durationMs) * time.Millisecond)
	cooldownEnds := effectEnds.Add(time.Duration(cooldownMs) * time.Millisecond)

	s.skillState.SkillID = targetSkillID
	s.skillState.State = SkillStateActive
	s.skillState.ActivatedAt = now
	s.skillState.EffectEndsAt = effectEnds
	s.skillState.CooldownEndsAt = cooldownEnds
	s.skillState.DurationMs = def.durationMs
	s.skillState.CooldownMs = cooldownMs
	s.skillState.HealFlat = def.healFlat
	s.skillState.HealPerSec = def.healPerSec
	s.skillState.SpeedBoost = def.speedBoost
	s.skillState.LastHealTick = now
	s.skillState.LastSequence = seq
	s.skillState.Version++
	s.skillState.OriginalPayload = append([]byte(nil), rawPayload...)

	log.Printf("[SKILL_ACTIVATED] acc=%d ent=%#x skill=%d (%s) state=ACTIVE duration=%dms cooldown=%dms v=%d",
		s.player.AccountID, s.entityID, targetSkillID, def.name, def.durationMs, cooldownMs, s.skillState.Version)

	// 9. Apply Instant Gameplay Effects (HealFlat)
	if def.healFlat > 0 {
		hp := m.entityHP(s.entityID)
		if hp > 0 {
			gain := uint16(def.healFlat)
			if hp+gain > m.settings.maxHP {
				gain = m.settings.maxHP - hp
			}
			if gain > 0 {
				m.hp[s.entityID] = hp + gain
				s.sendVar(packet.CmdPRISync, m.priPayload(), 1)
				log.Printf("[SKILL_HEAL_FLAT] acc=%d ent=%#x healed=%d newHP=%d",
					s.player.AccountID, s.entityID, gain, m.hp[s.entityID])
			}
		}
	}

	// 10. Replicate State to All Clients
	// A. Relay CmdUseActiveSkill (244)
	if len(rawPayload) > 0 {
		m.broadcastAll(packet.CmdUseActiveSkill, rawPayload)
	} else {
		payload := make([]byte, 8)
		binary.LittleEndian.PutUint32(payload[0:], s.entityID)
		binary.LittleEndian.PutUint32(payload[4:], targetSkillID)
		m.broadcastAll(packet.CmdUseActiveSkill, payload)
	}

	// B. Broadcast StartEffecting (CmdSyncActiveSkillState 246 status 1)
	stateActive := buildSkillStatePayload(s.entityID, targetSkillID, SkillSyncStartEffecting, m.skillClock())
	m.broadcastAll(packet.CmdSyncActiveSkillState, stateActive)

	// C. Relay CmdSyncActSkill (253)
	if len(rawPayload) > 0 {
		m.broadcastAll(packet.CmdSyncActSkill, rawPayload)
	}

	return SkillActivationResult{Accepted: true, Reason: RejectNone, State: SkillStateActive, SkillID: targetSkillID}
}

// handleUseActiveSkill handles cmd 244 (RUDP_USE_ACTIVE_SKILL): player pressed active skill button.
func (s *session) handleUseActiveSkill(p *packet.Packet) {
	var payload []byte
	var seq uint16
	if p != nil {
		payload = p.Payload
		seq = p.SeqID
	}

	skillID := parseSkillID(payload, s.equippedActiveSkillID)

	log.Printf("[SKILL_REQUEST] acc=%d ent=%#x skillReq=%d len=%dB payload=%x",
		s.player.AccountID, s.entityID, skillID, len(payload), payload)

	s.ActivateActiveSkill(skillID, seq, payload)
}

// stepSkill is called every match tick on the match goroutine, handling:
// - Periodic Heal-over-time (HoT)
// - Transition ACTIVE -> COOLDOWN when effect duration ends
// - Transition COOLDOWN -> READY when cooldown period ends
func (s *session) stepSkill(now time.Time) {
	m := s.match
	if m == nil {
		return
	}

	// === Phase 1: ACTIVE STATE (Effect is active) ===
	if s.skillState.State == SkillStateActive {
		// Apply Heal-over-time tick (1-second intervals)
		if s.skillState.HealPerSec > 0 {
			if now.Sub(s.skillState.LastHealTick) >= time.Second {
				hp := m.entityHP(s.entityID)
				if hp > 0 && hp < m.settings.maxHP && m.lifeOf(s.entityID) == lifeAlive {
					gain := uint16(s.skillState.HealPerSec)
					if hp+gain > m.settings.maxHP {
						gain = m.settings.maxHP - hp
					}
					if gain > 0 {
						m.hp[s.entityID] = hp + gain
						s.sendVar(packet.CmdPRISync, m.priPayload(), 1)
						log.Printf("[SKILL_HOT] acc=%d ent=%#x +%d HP -> %d/%d",
							s.player.AccountID, s.entityID, gain, m.hp[s.entityID], m.settings.maxHP)
					}
				}
				s.skillState.LastHealTick = s.skillState.LastHealTick.Add(time.Second)
			}
		}

		// Check if effect duration has finished -> transition to COOLDOWN
		if now.After(s.skillState.EffectEndsAt) || now.Equal(s.skillState.EffectEndsAt) {
			s.skillState.State = SkillStateCooldown
			s.skillState.CooldownEndsAt = now.Add(time.Duration(s.skillState.CooldownMs) * time.Millisecond)
			s.skillState.Version++

			// Broadcast StopEffecting (cmd 246 status 2) so client UI switches from ACTIVE to COOLDOWN
			stateStop := buildSkillStatePayload(s.entityID, s.skillState.SkillID, SkillSyncStopEffecting, s.match.skillClock())
			m.broadcastAll(packet.CmdSyncActiveSkillState, stateStop)

			// Broadcast CmdStopActiveSkill (cmd 245)
			stopPayload := buildStopSkillPayload(s.entityID, s.skillState.SkillID)
			m.broadcastAll(packet.CmdStopActiveSkill, stopPayload)

			log.Printf("[SKILL_EFFECT_ENDED] acc=%d ent=%#x skill=%d state=COOLDOWN cdEnds=%v",
				s.player.AccountID, s.entityID, s.skillState.SkillID, s.skillState.CooldownEndsAt)
		}
		return
	}

	// === Phase 2: COOLDOWN STATE (Waiting for cooldown to expire) ===
	if s.skillState.State == SkillStateCooldown {
		if now.After(s.skillState.CooldownEndsAt) || now.Equal(s.skillState.CooldownEndsAt) {
			s.skillState.State = SkillStateReady
			s.skillState.Version++

			// Broadcast RefreshCD (cmd 246 status 4) so client UI resets radial cooldown back to READY
			stateRefresh := buildSkillStatePayload(s.entityID, s.skillState.SkillID, SkillSyncRefreshCD, 0)
			m.broadcastAll(packet.CmdSyncActiveSkillState, stateRefresh)

			log.Printf("[SKILL_COOLDOWN_FINISHED] acc=%d ent=%#x skill=%d state=READY",
				s.player.AccountID, s.entityID, s.skillState.SkillID)
		}
	}
}

// ResetSkillState resets the player's active skill state (e.g. round restart, respawn, disconnect).
func (s *session) ResetSkillState(reason string) {
	skillID := s.skillState.SkillID
	if skillID == 0 {
		skillID = s.equippedActiveSkillID
	}
	if skillID == 0 {
		skillID = 2006
	}

	s.skillState = ActiveSkillState{
		SkillID:         skillID,
		SlotID:          0,
		State:           SkillStateReady,
		Version:         s.skillState.Version + 1,
		OriginalPayload: nil,
	}

	// Force client UI to reset via RefreshCD
	if s.match != nil && s.entityID != 0 {
		stateRefresh := buildSkillStatePayload(s.entityID, skillID, SkillSyncRefreshCD, 0)
		s.match.broadcastAll(packet.CmdSyncActiveSkillState, stateRefresh)
	}

	log.Printf("[SKILL_RESET] acc=%d ent=%#x skill=%d reason=%s state=READY v=%d",
		s.player.AccountID, s.entityID, skillID, reason, s.skillState.Version)
}

// resetSkill is backward-compatible helper calling ResetSkillState.
func (s *session) resetSkill() {
	s.ResetSkillState("legacy_reset")
}

// handleStopActiveSkill handles cmd 245 (RUDP_STOP_ACTIVE_SKILL).
// Server validates if effect can be stopped early.
func (s *session) handleStopActiveSkill(p *packet.Packet) {
	pLen := 0
	if p != nil {
		pLen = len(p.Payload)
	}
	log.Printf("[SKILL_STOP_REQUEST] acc=%d ent=%#x len=%d", s.player.AccountID, s.entityID, pLen)

	// If currently active, server checks and transitions to Cooldown
	if s.skillState.State == SkillStateActive {
		now := time.Now()
		s.skillState.State = SkillStateCooldown
		s.skillState.CooldownEndsAt = now.Add(time.Duration(s.skillState.CooldownMs) * time.Millisecond)
		s.skillState.Version++

		if s.match != nil {
			stateStop := buildSkillStatePayload(s.entityID, s.skillState.SkillID, SkillSyncStopEffecting, s.match.skillClock())
			s.match.broadcastAll(packet.CmdSyncActiveSkillState, stateStop)

			stopPayload := buildStopSkillPayload(s.entityID, s.skillState.SkillID)
			s.match.broadcastAll(packet.CmdStopActiveSkill, stopPayload)
		}
		log.Printf("[SKILL_STOP_EARLY] acc=%d ent=%#x skill=%d state=COOLDOWN cdEnds=%v",
			s.player.AccountID, s.entityID, s.skillState.SkillID, s.skillState.CooldownEndsAt)
	} else if s.match != nil {
		stopPayload := buildStopSkillPayload(s.entityID, s.skillState.SkillID)
		s.match.broadcastAll(packet.CmdStopActiveSkill, stopPayload)
	}
}

// onDownedOrKilled cancels an in-progress active skill when the player is knocked or killed.
func (s *session) onDownedOrKilled(reason string) {
	if s.skillState.State == SkillStateActive {
		now := time.Now()
		s.skillState.State = SkillStateCooldown
		s.skillState.CooldownEndsAt = now.Add(time.Duration(s.skillState.CooldownMs) * time.Millisecond)
		s.skillState.Version++

		if s.match != nil {
			stateStop := buildSkillStatePayload(s.entityID, s.skillState.SkillID, SkillSyncStopEffecting, s.match.skillClock())
			s.match.broadcastAll(packet.CmdSyncActiveSkillState, stateStop)

			stopPayload := buildStopSkillPayload(s.entityID, s.skillState.SkillID)
			s.match.broadcastAll(packet.CmdStopActiveSkill, stopPayload)
		}
		log.Printf("[SKILL_CANCELLED_LIFE] acc=%d ent=%#x skill=%d reason=%s",
			s.player.AccountID, s.entityID, s.skillState.SkillID, reason)
	}
}

// onEnemyDowned handles active skill perks triggered by downing or eliminating an enemy
// (e.g. Wukong's Camouflage cooldown instantly refreshes upon knocking/killing an opponent).
func (s *session) onEnemyDowned() {
	if s.skillState.SkillID == 606 || s.equippedActiveSkillID == 606 || sameSkillGroup(s.skillState.SkillID, 606) {
		if s.skillState.State == SkillStateCooldown {
			s.skillState.State = SkillStateReady
			s.skillState.Version++

			if s.match != nil {
				stateRefresh := buildSkillStatePayload(s.entityID, s.skillState.SkillID, SkillSyncRefreshCD, 0)
				s.match.broadcastAll(packet.CmdSyncActiveSkillState, stateRefresh)
			}
			log.Printf("[SKILL_WUKONG_REFRESH] acc=%d ent=%#x downed enemy -> Wukong CD reset to READY",
				s.player.AccountID, s.entityID)
		}
	}
}

// handleSyncActSkill handles cmd 253 (RUDP_SYNC_ACTSKILL): skill action replication.
func (s *session) handleSyncActSkill(p *packet.Packet) {
	log.Printf("[SKILL_SYNC_ACT] acc=%d ent=%#x len=%d", s.player.AccountID, s.entityID, len(p.Payload))
	if s.match != nil {
		s.match.broadcastAll(packet.CmdSyncActSkill, p.Payload)
	} else {
		s.sendDataLog(packet.CmdSyncActSkill, p.Payload, "CmdSyncActSkill echo")
	}
}
