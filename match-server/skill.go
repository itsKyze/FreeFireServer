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
	speedBoost bool // apply speed boost during duration (relay only)
}

// skillDB maps skillID → skillDef. Covers the most common active characters.
// Skills not listed here still broadcast correctly (client drives the animation),
// the server just won't apply server-side HP/cooldown logic.
var skillDB = map[uint32]skillDef{
	// Alok — Healing Heartbeat (heals 5 HP/s for 5 s, 15 s CD)
	2006: {durationMs: 5000, cooldownMs: 15000, healPerSec: 5},
	4706: {durationMs: 5000, cooldownMs: 15000, healPerSec: 5}, // skin variant

	// Chrono — Time Turner (barrier, 6 s, 50 s CD)
	3406: {durationMs: 6000, cooldownMs: 50000},
	// Chrono level 6
	3456: {durationMs: 6000, cooldownMs: 40000},

	// Skyler — Riptide Rhythm (destroys gloos, heals 4 HP per gloo, 60 s CD)
	2206: {durationMs: 2000, cooldownMs: 60000, healFlat: 20},

	// A124 — Thrill of Battle (convert EP→HP instantly, 10 s CD)
	1406: {durationMs: 0, cooldownMs: 10000, healFlat: 50},

	// Wukong — Camouflage (disguise for 10 s, 200 s CD)
	4106: {durationMs: 10000, cooldownMs: 200000},

	// Kelly / Dash — sprint boost (6 s, 22 s CD)
	1006: {durationMs: 6000, cooldownMs: 22000, speedBoost: true},

	// Kapella — Healing Song (passive-style, treat as instant heal burst)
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

	// Maro — Falcon Fervor (sniper boost, passive; treat as 0 duration)
	11006: {durationMs: 0, cooldownMs: 30000},

	// Xayne — Xtreme Encounter (instant burst heal 80 HP, 100 s CD)
	12006: {durationMs: 0, cooldownMs: 100000, healFlat: 80},

	// Dimitri — Healing Heartbeat v2 (heal 3 HP/s, 6 s, 85 s CD)
	13006: {durationMs: 6000, cooldownMs: 85000, healPerSec: 3},

	// Otho — Memory Mist (5 s, 60 s CD)
	14006: {durationMs: 5000, cooldownMs: 60000},

	// Kenta — Swordsman's Wrath (barrier 3 s, 70 s CD)
	15006: {durationMs: 3000, cooldownMs: 70000},

	// Thiva — Vital Vibes (passive heal, 5 s, 30 s CD)
	16006: {durationMs: 5000, cooldownMs: 30000, healPerSec: 5},

	// Luqueta — Hat Trick (HP boost on kill — treat as heal burst)
	17006: {durationMs: 0, cooldownMs: 45000, healFlat: 25},
}

// buildSkillStatePayload encodes [entityID u32][skillID u32][status u32]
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
func (s *session) handleUseActiveSkill(p *packet.Packet) {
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

	stateActive := buildSkillStatePayload(s.entityID, skillID, SkillSyncStartEffecting)

	if s.match != nil {
		// 1. Relay the raw skill-use packet to all (client drives animation)
		s.match.broadcastAll(packet.CmdUseActiveSkill, p.Payload)
		// 2. Broadcast state=1 (StartEffecting) so every client starts the cooldown bar
		s.match.broadcastAll(packet.CmdSyncActiveSkillState, stateActive)

		// 3. Server-side effect: heal / boost
		def, known := skillDB[skillID]
		if known {
			s.applySkillEffect(skillID, def)
		} else {
			// Unknown skill — still apply a small instant heal so the player feels something
			s.applySkillEffect(skillID, skillDef{durationMs: 4000, cooldownMs: 30000, healFlat: 10})
		}
	} else {
		s.sendDataLog(packet.CmdUseActiveSkill, p.Payload, "CmdUseActiveSkill echo")
		s.sendDataLog(packet.CmdSyncActiveSkillState, stateActive, "CmdSyncActiveSkillState active")
	}
}

// applySkillEffect runs the server-side HP/cooldown logic for a used skill.
func (s *session) applySkillEffect(skillID uint32, def skillDef) {
	m := s.match
	if m == nil {
		return
	}

	// Instant heal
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

	// Heal-over-time during skill duration
	if def.healPerSec > 0 && def.durationMs > 0 {
		entityID := s.entityID
		ticks := def.durationMs / 1000
		healPerTick := def.healPerSec
		go func() {
			for i := 0; i < ticks; i++ {
				time.Sleep(1 * time.Second)
				hp := m.entityHP(entityID)
				if hp > 0 && hp < m.settings.maxHP {
					gain := uint16(healPerTick)
					if hp+gain > m.settings.maxHP {
						gain = m.settings.maxHP - hp
					}
					m.hp[entityID] = hp + gain
					// Find the session and send PRISync
					for _, pl := range m.players {
						if pl != nil && pl.entityID == entityID {
							pl.sendVar(packet.CmdPRISync, m.priPayload(), 1)
							break
						}
					}
				}
			}
		}()
	}

	// After skill duration, send StopEffecting + RefreshCD
	if def.durationMs > 0 {
		entityID := s.entityID
		go func() {
			time.Sleep(time.Duration(def.durationMs) * time.Millisecond)
			stateStop := buildSkillStatePayload(entityID, skillID, SkillSyncStopEffecting)
			m.broadcastAll(packet.CmdSyncActiveSkillState, stateStop)

			// After cooldown, send RefreshCD so the skill button re-enables
			time.Sleep(time.Duration(def.cooldownMs) * time.Millisecond)
			stateRefresh := buildSkillStatePayload(entityID, skillID, SkillSyncRefreshCD)
			m.broadcastAll(packet.CmdSyncActiveSkillState, stateRefresh)
			log.Printf("[mm-udp] SKILL_COOLDOWN_DONE ent=%#x skillID=%d", entityID, skillID)
		}()
	} else {
		// Instant skill (no duration): immediately mark as stopped + schedule CD refresh
		entityID := s.entityID
		stateStop := buildSkillStatePayload(entityID, skillID, SkillSyncStopEffecting)
		m.broadcastAll(packet.CmdSyncActiveSkillState, stateStop)
		go func() {
			time.Sleep(time.Duration(def.cooldownMs) * time.Millisecond)
			stateRefresh := buildSkillStatePayload(entityID, skillID, SkillSyncRefreshCD)
			m.broadcastAll(packet.CmdSyncActiveSkillState, stateRefresh)
			log.Printf("[mm-udp] SKILL_COOLDOWN_DONE ent=%#x skillID=%d", entityID, skillID)
		}()
	}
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
