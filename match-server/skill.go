package main

import (
	"encoding/binary"
	"log"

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
		s.match.broadcastAll(packet.CmdUseActiveSkill, p.Payload)
		s.match.broadcastAll(packet.CmdSyncActiveSkillState, stateActive)

		// If Alok (2006 / 4706), grant EP / heal boost immediately
		if skillID == 2006 || skillID == 4706 {
			hp := s.match.entityHP(s.entityID)
			if hp > 0 && hp < s.match.settings.maxHP {
				gain := uint16(50) // Alok heals 50 HP
				if hp+gain > s.match.settings.maxHP {
					gain = s.match.settings.maxHP - hp
				}
				s.match.hp[s.entityID] = hp + gain
			}
		}

		s.sendVar(packet.CmdPRISync, s.match.priPayload(), 1)
	} else {
		s.sendDataLog(packet.CmdUseActiveSkill, p.Payload, "CmdUseActiveSkill echo")
		s.sendDataLog(packet.CmdSyncActiveSkillState, stateActive, "CmdSyncActiveSkillState active")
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
