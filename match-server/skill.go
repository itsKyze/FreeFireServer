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

// skillDB maps skillID → skillDef.
var skillDB = map[uint32]skillDef{
	// Alok — Healing Heartbeat (heals 5 HP/s for 5 s, 15 s CD)
	2006: {durationMs: 5000, cooldownMs: 15000, healPerSec: 5},
	4706: {durationMs: 5000, cooldownMs: 15000, healPerSec: 5}, // skin variant

	// Chrono — Time Turner (barrier, 6 s, 50 s CD)
	3406: {durationMs: 6000, cooldownMs: 50000},
	3456: {durationMs: 6000, cooldownMs: 40000}, // level 6

	// Skyler — Riptide Rhythm (destroys gloos, heals 4 HP per gloo, 60 s CD)
	2206: {durationMs: 2000, cooldownMs: 60000, healFlat: 20},

	// A124 — Thrill of Battle (convert EP→HP instantly, 10 s CD)
	1406: {durationMs: 0, cooldownMs: 10000, healFlat: 50},

	// Wukong — Camouflage (disguise for 10 s, 200 s CD)
	4106: {durationMs: 10000, cooldownMs: 200000},

	// Kelly / Dash — sprint boost (6 s, 22 s CD)
	1006: {durationMs: 6000, cooldownMs: 22000, speedBoost: true},

	// Kapella — Healing Song
	5006: {durationMs: 0, cooldownMs: 45000, healFlat: 30},

	// Jai — Raging Reload (instant, 20 s CD)
	6006: {durationMs: 0, cooldownMs: 20000},

	// Nairi — Ice Iron (6 s, 45 s CD)
	7006: {durationMs: 6000, cooldownMs: 45000},

	// Steffie — Painted Refuge (5 s, 30 s CD)
	8006: {durationMs: 5000, cooldownMs: 30000},

	// D-Bee — Bullet Beats (5 s, 20 s CD)
	9106: {durationMs: 5000, cooldownMs: 20000, speedBoost: true},

	// Clu — Tracing Steps (5 s, 50 s CD)
	10006: {durationMs: 5000, cooldownMs: 50000},

	// Maro — Falcon Fervor
	11006: {durationMs: 0, cooldownMs: 30000},

	// Xayne — Xtreme Encounter (instant burst heal 80 HP, 100 s CD)
	12006: {durationMs: 0, cooldownMs: 100000, healFlat: 80},

	// Dimitri — Healing Heartbeat v2 (heal 3 HP/s, 6 s, 85 s CD)
	13006: {durationMs: 6000, cooldownMs: 85000, healPerSec: 3},

	// Otho — Memory Mist (5 s, 60 s CD)
	14006: {durationMs: 5000, cooldownMs: 60000},

	// Kenta — Swordsman's Wrath (barrier 3 s, 70 s CD)
	15006: {durationMs: 3000, cooldownMs: 70000},

	// Thiva — Vital Vibes (5 s, 30 s CD)
	16006: {durationMs: 5000, cooldownMs: 30000, healPerSec: 5},

	// Luqueta — Hat Trick
	17006: {durationMs: 0, cooldownMs: 45000, healFlat: 25},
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
		// Unknown skill: give a short generic effect
		def = skillDef{durationMs: 4000, cooldownMs: 30000, healFlat: 10}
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

	// 3. Apply instant heal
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

	// 4. Arm the tick-based skill state so stepSkill() handles the rest on the match goroutine.
	//    This is race-free: handleUseActiveSkill runs on the match goroutine (via mailbox).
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
//   - Sending SkillSyncStopEffecting when the effect duration expires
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

		// Check if effect duration has expired → send StopEffecting
		if now.After(s.skillEnd) || now.Equal(s.skillEnd) {
			stateStop := buildSkillStatePayload(s.entityID, s.skillID, SkillSyncStopEffecting)
			m.broadcastAll(packet.CmdSyncActiveSkillState, stateStop)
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
