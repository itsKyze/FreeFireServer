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

// buildSkillStatePayload encodes [entityID u32][skillID u32][status u32]
func buildSkillStatePayload(entityID uint32, skillID uint32, status uint32) []byte {
	buf := make([]byte, 12)
	binary.LittleEndian.PutUint32(buf[0:], entityID)
	binary.LittleEndian.PutUint32(buf[4:], skillID)
	binary.LittleEndian.PutUint32(buf[8:], status)
	return buf
}

// handleUseActiveSkill handles cmd 244 (RUDP_USE_ACTIVE_SKILL): the player pressed the active skill button
// (Alok DJ Drop the Beat, Chrono Time Turner, Skyler Sonic Wave, Tatsuya Rebel Rush, Dimitri, etc.).
func (s *session) handleUseActiveSkill(p *packet.Packet) {
	var skillID uint32
	if len(p.Payload) >= 8 {
		skillID = binary.LittleEndian.Uint32(p.Payload[4:])
	}
	if skillID == 0 && len(p.Payload) >= 4 {
		skillID = binary.LittleEndian.Uint32(p.Payload[0:])
	}
	if skillID == 0 {
		skillID = 2006 // default to Alok Drop the Beat
	}

	log.Printf("[mm-udp] USE_ACTIVE_SKILL ent=%#x skillID=%d payload=%x", s.entityID, skillID, p.Payload)

	// Build the official SkillSyncStartEffecting state packet (cmd 246)
	stateActive := buildSkillStatePayload(s.entityID, skillID, SkillSyncStartEffecting)

	if s.match != nil {
		// Broadcast to all clients in the match
		s.match.broadcastToAll(packet.CmdUseActiveSkill, p.Payload)
		s.match.broadcastToAll(packet.CmdSyncActiveSkillState, stateActive)

		// If Alok (2006 / 4706), apply Alok's heal over time: +5 HP/sec for 10 seconds
		if skillID == 2006 || skillID == 4706 {
			go func(m *Match, ent uint32, maxHP uint16) {
				ticker := time.NewTicker(1 * time.Second)
				defer ticker.Stop()
				for i := 0; i < 10; i++ {
					<-ticker.C
					m.mu.Lock()
					curHP := m.entityHP(ent)
					if curHP > 0 && curHP < maxHP {
						newHP := curHP + 5
						if newHP > maxHP {
							newHP = maxHP
						}
						m.hp[ent] = newHP
					}
					m.mu.Unlock()
					s.sendVar(packet.CmdPRISync, m.priPayload(), 1)
				}
				// After 10s, send StopEffecting
				stopState := buildSkillStatePayload(ent, skillID, SkillSyncStopEffecting)
				m.broadcastToAll(packet.CmdSyncActiveSkillState, stopState)
			}(s.match, s.entityID, s.match.settings.maxHP)
		} else {
			s.sendVar(packet.CmdPRISync, s.match.priPayload(), 1)
		}
	} else {
		s.sendDataLog(packet.CmdUseActiveSkill, p.Payload, "CmdUseActiveSkill echo")
		s.sendDataLog(packet.CmdSyncActiveSkillState, stateActive, "CmdSyncActiveSkillState active")
	}
}

// handleStopActiveSkill handles cmd 245 (RUDP_STOP_ACTIVE_SKILL): active skill duration ended or cancelled.
func (s *session) handleStopActiveSkill(p *packet.Packet) {
	log.Printf("[mm-udp] STOP_ACTIVE_SKILL ent=%#x len=%d", s.entityID, len(p.Payload))
	if s.match != nil {
		s.match.broadcastToAll(packet.CmdStopActiveSkill, p.Payload)
	} else {
		s.sendDataLog(packet.CmdStopActiveSkill, p.Payload, "CmdStopActiveSkill echo")
	}
}

// handleSyncActSkill handles cmd 253 (RUDP_SYNC_ACTSKILL): skill transform / dash / melee action sync.
func (s *session) handleSyncActSkill(p *packet.Packet) {
	log.Printf("[mm-udp] SYNC_ACTSKILL ent=%#x len=%d", s.entityID, len(p.Payload))
	if s.match != nil {
		s.match.broadcastToAll(packet.CmdSyncActSkill, p.Payload)
	} else {
		s.sendDataLog(packet.CmdSyncActSkill, p.Payload, "CmdSyncActSkill echo")
	}
}
