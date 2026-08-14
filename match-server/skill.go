package main

import (
	"log"

	"libmadoka/match-server/packet"
)

// broadcastToAll relays a packet to every player in the match (including the sender).
func (m *Match) broadcastToAll(cmd uint16, payload []byte) {
	if m == nil {
		return
	}
	for _, p := range m.players {
		if p != nil && p.out != nil {
			p.out.send(&packet.Packet{SendOption: packet.SendReliable, Cmd: cmd, Flags: packet.FlagEncrypted, Payload: payload}, "")
		}
	}
}

// handleUseActiveSkill handles cmd 244 (RUDP_USE_ACTIVE_SKILL): the player pressed the active skill button
// (Alok DJ Drop the Beat, Chrono Time Turner, Skyler Sonic Wave, Tatsuya Rebel Rush, Dimitri, etc.).
// The server acknowledges it and broadcasts to all other players in the match so the aura, sound effect,
// and cooldown activate.
func (s *session) handleUseActiveSkill(p *packet.Packet) {
	log.Printf("[mm-udp] USE_ACTIVE_SKILL ent=%#x len=%d", s.entityID, len(p.Payload))
	if s.match != nil {
		s.match.broadcastToAll(packet.CmdUseActiveSkill, p.Payload)
		s.match.broadcastToAll(packet.CmdSyncActiveSkillState, p.Payload)
		// Trigger immediate PRI sync so player health/buff updates take effect
		s.sendVar(packet.CmdPRISync, s.match.priPayload(), 1)
	} else {
		s.sendDataLog(packet.CmdUseActiveSkill, p.Payload, "CmdUseActiveSkill echo")
		s.sendDataLog(packet.CmdSyncActiveSkillState, p.Payload, "CmdSyncActiveSkillState echo")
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
