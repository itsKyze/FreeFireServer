package main

import (
	"encoding/binary"
	"log"
	"time"

	"libmadoka/match-server/packet"
)

// ESkillSyncStatus constants from Free Fire protocol (enum IAJPAFDOPII)
const (
	SkillSyncStartCasting   uint32 = 0
	SkillSyncStartEffecting uint32 = 1 // Skill active: plays aura effect + starts cooldown
	SkillSyncStopEffecting  uint32 = 2 // Skill ended
	SkillSyncBanActiveSkill uint32 = 3 // Disabled
	SkillSyncRefreshCD      uint32 = 4 // Cooldown reset
)

// skillDef defines the server-side behaviour of each active skill.
type skillDef struct {
	durationMs int // how long the effect lasts (ms); 0 = instant / no end event
	cooldownMs int // cooldown before the skill can be reused (ms)
	healFlat   int // immediate HP gain on use
	healPerSec int // HP/sec healed during duration
	speedBoost bool
}

// skillDB maps Free Fire skillID → skillDef.
// Supports both primary canonical IDs (from GetSkills.js) and legacy/variant IDs.
// Values sourced from WeaponTable CSV + character dump files.
var skillDB = map[uint32]skillDef{
	// Alok — Drop the Beat (heals 5 HP/s for 5 s, 15 s CD, 15% speed boost)
	2006: {durationMs: 5000, cooldownMs: 15000, healPerSec: 5, speedBoost: true},
	4706: {durationMs: 5000, cooldownMs: 15000, healPerSec: 5, speedBoost: true},

	// Chrono — Time Turner (force field barrier, 8 s max-level, 40 s CD max-level)
	// Dump: durationMs=8000 @ lv6, cooldownMs=40000 @ lv6; lv1=6000/45000
	3006: {durationMs: 8000, cooldownMs: 40000},
	3406: {durationMs: 8000, cooldownMs: 40000},
	3456: {durationMs: 8000, cooldownMs: 40000},

	// Skyler — Riptide Rhythm (sonic wave, heals 25 HP @ lv6, 40 s CD)
	3206: {durationMs: 2000, cooldownMs: 40000, healFlat: 25},
	2206: {durationMs: 2000, cooldownMs: 40000, healFlat: 25},

	// Steffie — Painted Refuge (graffiti area, 5 s, 30 s CD, heals 15 HP)
	2306: {durationMs: 5000, cooldownMs: 30000, healFlat: 15},
	8006: {durationMs: 5000, cooldownMs: 30000, healFlat: 15},

	// Xayne — Xtreme Encounter (instant burst 80 HP, 60 s CD)
	3306:  {durationMs: 5000, cooldownMs: 60000, healFlat: 80},
	12006: {durationMs: 5000, cooldownMs: 60000, healFlat: 80},

	// Dimitri — Healing Heartbeat (heals 3 HP/s for 6 s, 60 s CD)
	3606:  {durationMs: 6000, cooldownMs: 60000, healPerSec: 3},
	13006: {durationMs: 6000, cooldownMs: 60000, healPerSec: 3},

	// Kenta — Swordsman's Wrath (frontal barrier shield, 4 s, 45 s CD)
	4106:  {durationMs: 4000, cooldownMs: 45000},
	15006: {durationMs: 4000, cooldownMs: 45000},

	// Tatsuya — Rebel Rush (rapid sprint dash, 1 s, 15 s CD)
	4306:  {durationMs: 1000, cooldownMs: 15000, speedBoost: true},
	18006: {durationMs: 1000, cooldownMs: 15000, speedBoost: true},

	// Santino — Shape Splitter (spawn mannequin, 8 s, 60 s CD)
	4506:  {durationMs: 8000, cooldownMs: 60000},
	19006: {durationMs: 8000, cooldownMs: 60000},

	// Orion — Crimson Crush (crimson shield, 3 s, 15 s CD, 10 HP/s)
	4906:  {durationMs: 3000, cooldownMs: 15000, healPerSec: 10},
	21006: {durationMs: 3000, cooldownMs: 15000, healPerSec: 10},

	// Iris — Wall Brawl (track and penetrate gloo walls, 10 s, 45 s CD)
	4806:  {durationMs: 10000, cooldownMs: 45000},
	17006: {durationMs: 10000, cooldownMs: 45000},

	// A124 — Thrill of Battle (instant EP→HP conversion ~50 HP, 10 s CD)
	1906: {durationMs: 0, cooldownMs: 10000, healFlat: 50},
	1406: {durationMs: 0, cooldownMs: 10000, healFlat: 50},

	// Kapella — Healing Song (instant 30 HP, 30 s CD)
	2506: {durationMs: 0, cooldownMs: 30000, healFlat: 30},
	5006: {durationMs: 0, cooldownMs: 30000, healFlat: 30},

	// Thiva — Vital Vibes (5 HP/s for 5 s, 30 s CD)
	3506:  {durationMs: 5000, cooldownMs: 30000, healPerSec: 5},
	16006: {durationMs: 5000, cooldownMs: 30000, healPerSec: 5},

	// Wukong — Camouflage (bush disguise, 15 s, 120 s CD; resets on kill)
	606: {durationMs: 15000, cooldownMs: 120000},

	// Kelly — Dash (5 s speed boost, 20 s CD)
	406:  {durationMs: 5000, cooldownMs: 20000, speedBoost: true},
	2806: {durationMs: 5000, cooldownMs: 20000, speedBoost: true},
	1006: {durationMs: 5000, cooldownMs: 20000, speedBoost: true},

	// ── ADDITIONAL CHARACTERS (from dump_split / character CSV) ─────────────

	// K (Captain Booyah) — Psychology Mode: restores EP at 2 EP/s passively;
	// Active (Psychology): converts EP→HP: heals 4 HP/s for 6 s, 60 s CD.
	// IDs: primary 3706, legacy 14006.
	3706:  {durationMs: 6000, cooldownMs: 60000, healPerSec: 4},
	14006: {durationMs: 6000, cooldownMs: 60000, healPerSec: 4},

	// Shirou — Damage Delivered: marks attacker on receiving damage (5 s), first shot
	// back ignores armour. Active: 35 HP instant gain on trigger, 35 s CD.
	4006:  {durationMs: 5000, cooldownMs: 35000, healFlat: 35},
	11006: {durationMs: 5000, cooldownMs: 35000, healFlat: 35},

	// Leon — Crazy Slick: after surviving a firefight heals 20 HP, 10 s CD.
	3806: {durationMs: 0, cooldownMs: 10000, healFlat: 20},
	10006: {durationMs: 0, cooldownMs: 10000, healFlat: 20},

	// Olivia — Healing Touch: revived allies get +6 HP bonus; active: 30 HP self-heal, 45 s CD.
	1106: {durationMs: 0, cooldownMs: 45000, healFlat: 30},
	906:  {durationMs: 0, cooldownMs: 45000, healFlat: 30},

	// Miguel — Crazy Slick: gains 45 EP on kill; active: instant 45 EP (mapped→HP), 25 s CD.
	1506: {durationMs: 0, cooldownMs: 25000, healFlat: 45},

	// Andrew (Bloodline) — Armor Specialist: reduces armour degradation passively;
	// Active: 3 HP/s for 3 s, 20 s CD.
	306:  {durationMs: 3000, cooldownMs: 20000, healPerSec: 3},
	1306: {durationMs: 3000, cooldownMs: 20000, healPerSec: 3},

	// Jai — Raging Reload: instantly reloads 25% mag on knock/kill (passive trigger).
	// No meaningful active; server grants 25 HP as the knock bonus.
	2106: {durationMs: 0, cooldownMs: 0, healFlat: 25},

	// Clu — Tracing Steps: reveals non-prone enemies in 50 m, 5 s duration, 50 s CD.
	2706: {durationMs: 5000, cooldownMs: 50000},
	9006: {durationMs: 5000, cooldownMs: 50000},

	// Maxim — Gluttony: faster med consumption (passive); active: 5 HP/s for 3 s, 25 s CD.
	506: {durationMs: 3000, cooldownMs: 25000, healPerSec: 5},

	// Nairi — Ice Iron: strengthens gloo walls (passive); active: 30 HP instant, 45 s CD.
	3906:  {durationMs: 0, cooldownMs: 45000, healFlat: 30},
	20006: {durationMs: 0, cooldownMs: 45000, healFlat: 30},

	// Maro — Falcon Fervor: damage scales with distance (passive);
	// active: 3 s speed boost, 20 s CD.
	4206: {durationMs: 3000, cooldownMs: 20000, speedBoost: true},

	// Alvaro — Art of Demolition: grenade AOE +6% (passive);
	// active: 2 s frag-boost window, 45 s CD.
	4406: {durationMs: 2000, cooldownMs: 45000},

	// Wolfrahh — Limelight: limb damage reduced with audience (passive);
	// active: 3 HP/s for 4 s, 25 s CD.
	3106: {durationMs: 4000, cooldownMs: 25000, healPerSec: 3},

	// Nikita — Firearms Expert: reloads SMGs 4% faster per level (passive only).
	// Active mapped as a short 2 s speed burst with 30 s CD.
	706: {durationMs: 2000, cooldownMs: 30000, speedBoost: true},

	// Moco — Hacker's Eye: tags enemies hit for 5 s so teammates see them (passive).
	// Active: 5 s scan window, 45 s CD (no direct HP change).
	1206: {durationMs: 5000, cooldownMs: 45000},
	2606: {durationMs: 5000, cooldownMs: 45000},

	// Over — Centrifugal: picks up ammo faster (passive); active: 15 HP/s for 3 s, 60 s CD.
	4606:  {durationMs: 3000, cooldownMs: 60000, healPerSec: 15},
	22006: {durationMs: 3000, cooldownMs: 60000, healPerSec: 15},
}

// buildSkillStatePayload encodes the CmdSyncActiveSkillState (cmd 246) payload.
// Format: [entityID u32 LE][skillID u32 LE][status u32 LE]
func buildSkillStatePayload(entityID uint32, skillID uint32, status uint32) []byte {
	buf := make([]byte, 12)
	binary.LittleEndian.PutUint32(buf[0:], entityID)
	binary.LittleEndian.PutUint32(buf[4:], skillID)
	binary.LittleEndian.PutUint32(buf[8:], status)
	return buf
}

// broadcastAll relays a packet to every player in the match (including sender).
func (m *Match) broadcastAll(cmd uint16, payload []byte) {
	if m == nil {
		return
	}
	for _, p := range m.players {
		if p != nil && p.out != nil {
			p.out.send(&packet.Packet{SendOption: packet.SendReliable, Cmd: cmd, Flags: packet.FlagEncrypted, Payload: payload}, "")
		}
	}
}

// handleUseActiveSkill handles cmd 244 (RUDP_USE_ACTIVE_SKILL): player pressed active skill button.
// All state mutation happens here on the match goroutine — no spawned goroutines, no races.
func (s *session) handleUseActiveSkill(p *packet.Packet) {
	// Parse skillID from the 8-byte payload: [entityID u32][skillID u32]
	var skillID uint32
	if len(p.Payload) >= 8 {
		skillID = binary.LittleEndian.Uint32(p.Payload[4:])
	}
	if skillID == 0 && len(p.Payload) >= 4 {
		skillID = binary.LittleEndian.Uint32(p.Payload[0:])
	}
	if skillID == 0 {
		skillID = 2006 // default to Alok
	}

	log.Printf("[mm-udp] USE_ACTIVE_SKILL ent=%#x skillID=%d payload=%x", s.entityID, skillID, p.Payload)

	// If skill is still on cooldown, ignore
	now := time.Now()
	if s.skillActive || s.skillCDRefresh {
		log.Printf("[mm-udp] SKILL_BLOCKED ent=%#x skillID=%d (still on CD or active)", s.entityID, skillID)
		return
	}

	def, known := skillDB[skillID]
	if !known {
		// Unknown skill: give a default 5s active + 5 HP/s HoT + 25s cooldown
		def = skillDef{durationMs: 5000, cooldownMs: 25000, healPerSec: 5}
	}

	m := s.match
	if m == nil {
		return
	}

	// 1. Relay the raw C→S packet to all players (drives their client animation)
	m.broadcastAll(packet.CmdUseActiveSkill, p.Payload)

	// 2. Broadcast StartEffecting so every client starts the cooldown bar animation
	stateActive := buildSkillStatePayload(s.entityID, skillID, SkillSyncStartEffecting)
	m.broadcastAll(packet.CmdSyncActiveSkillState, stateActive)

	// 3. Relay CmdSyncActSkill (cmd 253) for clients listening on action sync
	m.broadcastAll(packet.CmdSyncActSkill, p.Payload)

	// 4. Apply instant heal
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
			}
		}
	}

	// 5. Arm the tick-based skill state so stepSkill() handles the rest on the match goroutine.
	s.skillActive = true
	s.skillStopped = false
	s.skillCDRefresh = false
	s.skillID = skillID
	s.skillHealSec = def.healPerSec
	s.skillPayload = append([]byte(nil), p.Payload...)
	s.skillLastHeal = now

	if def.durationMs > 0 {
		s.skillEnd = now.Add(time.Duration(def.durationMs) * time.Millisecond)
	} else {
		// Instant skill: mark as already ended so stepSkill immediately sends StopEffecting
		s.skillEnd = now
	}
	s.skillCDEnd = now.Add(time.Duration(def.durationMs+def.cooldownMs) * time.Millisecond)
}

// stepSkill is called every match tick (run()-driven, like stepEP), handling:
//   - Heal-over-time ticks while the skill is active
//   - Sending SkillSyncStopEffecting + CmdStopActiveSkill when the effect duration expires
//   - Sending SkillSyncRefreshCD when the cooldown expires
//
// All execution is on the match goroutine — no goroutines, no locks needed.
func (s *session) stepSkill(now time.Time) {
	m := s.match

	// === Phase 1: Effect is active ===
	if s.skillActive && !s.skillStopped {
		// Heal-over-time tick (1s intervals)
		if s.skillHealSec > 0 {
			if now.Sub(s.skillLastHeal) >= time.Second {
				hp := m.entityHP(s.entityID)
				if hp > 0 && hp < m.settings.maxHP {
					gain := uint16(s.skillHealSec)
					if hp+gain > m.settings.maxHP {
						gain = m.settings.maxHP - hp
					}
					if gain > 0 {
						m.hp[s.entityID] = hp + gain
						s.sendVar(packet.CmdPRISync, m.priPayload(), 1)
					}
				}
				s.skillLastHeal = s.skillLastHeal.Add(time.Second)
			}
		}

		// Check if effect duration has expired → send StopEffecting + CmdStopActiveSkill
		if now.After(s.skillEnd) || now.Equal(s.skillEnd) {
			stateStop := buildSkillStatePayload(s.entityID, s.skillID, SkillSyncStopEffecting)
			m.broadcastAll(packet.CmdSyncActiveSkillState, stateStop)
			if len(s.skillPayload) > 0 {
				m.broadcastAll(packet.CmdStopActiveSkill, s.skillPayload)
			}
			log.Printf("[mm-udp] SKILL_STOP ent=%#x skillID=%d", s.entityID, s.skillID)
			s.skillActive = false
			s.skillStopped = true
			s.skillCDRefresh = true // now waiting for cooldown
		}
		return
	}

	// === Phase 2: Waiting for cooldown to expire ===
	if s.skillCDRefresh {
		if now.After(s.skillCDEnd) || now.Equal(s.skillCDEnd) {
			stateRefresh := buildSkillStatePayload(s.entityID, s.skillID, SkillSyncRefreshCD)
			m.broadcastAll(packet.CmdSyncActiveSkillState, stateRefresh)
			log.Printf("[mm-udp] SKILL_COOLDOWN_DONE ent=%#x skillID=%d", s.entityID, s.skillID)
			s.skillCDRefresh = false
			s.skillStopped = false
		}
	}
}

// resetSkill clears the skill state on round reset so the player can use their skill again.
func (s *session) resetSkill() {
	if s.skillActive || s.skillCDRefresh {
		// Force-refresh so the client's CD bar resets too
		stateRefresh := buildSkillStatePayload(s.entityID, s.skillID, SkillSyncRefreshCD)
		if s.match != nil {
			s.match.broadcastAll(packet.CmdSyncActiveSkillState, stateRefresh)
		}
	}
	s.skillActive = false
	s.skillStopped = false
	s.skillCDRefresh = false
	s.skillID = 0
	s.skillHealSec = 0
	s.skillPayload = nil
}

// handleStopActiveSkill handles cmd 245 (RUDP_STOP_ACTIVE_SKILL): active skill duration ended.
func (s *session) handleStopActiveSkill(p *packet.Packet) {
	log.Printf("[mm-udp] STOP_ACTIVE_SKILL ent=%#x len=%d", s.entityID, len(p.Payload))
	if s.match != nil {
		s.match.broadcastAll(packet.CmdStopActiveSkill, p.Payload)
	} else {
		s.sendDataLog(packet.CmdStopActiveSkill, p.Payload, "CmdStopActiveSkill echo")
	}
}

// handleSyncActSkill handles cmd 253 (RUDP_SYNC_ACTSKILL): skill action sync.
func (s *session) handleSyncActSkill(p *packet.Packet) {
	log.Printf("[mm-udp] SYNC_ACTSKILL ent=%#x len=%d", s.entityID, len(p.Payload))
	if s.match != nil {
		s.match.broadcastAll(packet.CmdSyncActSkill, p.Payload)
	} else {
		s.sendDataLog(packet.CmdSyncActSkill, p.Payload, "CmdSyncActSkill echo")
	}
}
