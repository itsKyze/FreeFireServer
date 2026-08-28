package main

import (
	"context"
	"encoding/binary"
	"fmt"
	"log"
	"time"

	"libmadoka/match-server/anticheat"
	"libmadoka/match-server/message"
	"libmadoka/match-server/packet"
)

// route dispatches one decoded packet to its handler. The ack + the serve()/run() routing are
// done by dispatch; route runs either inline (pre-match) or on run()'s goroutine (via the mailbox).
// Each case is a thin delegate — the actual work lives in the handleXxx methods below.
func (s *session) route(p *packet.Packet) {
	switch p.Cmd {
	case packet.CmdHello, packet.CmdReconnect: // 1 / 5
		s.handleHello(p)
	case packet.CmdAck: // 2 — client's ACK of our reliable packets; stub does not resend.
	case packet.CmdPing: // 3
		s.handlePing(p)
	case packet.CmdJoinMatchPrepare: // 439 — buffers the (bigger) prepare_token chunk
		s.handleJoinMatchPrepare(p)
	case packet.CmdJoinMatchPost: // 440
		s.handleJoinMatchPost(p)
	case packet.CmdCSPurchase: // 408
		s.handleCSPurchase(p)
	case packet.CmdAddIcewall: // 218 — client's gloo-wall PLACE request (bidirectional cmd)
		s.handlePlaceIcewall(p)
	case packet.CmdIcewallTakeDamage: // 219 — a placed gloo wall took damage
		s.handleIcewallDamage(p)
	case packet.CmdTakeDamage: // 106
		s.handleTakeDamage(p)
	case packet.CmdWeaponAction: // 104 — start-fire / weapon-lift: relay + set the fire-state
		s.handleWeaponAction(p)
	case packet.CmdStopFire: // 105 — stop firing
		s.handleStopFire(p)
	case packet.CmdReloadStart, packet.CmdReloadFinish: // 133 / 134 — relay the reload animation
		s.handleReloadRelay(p)
	case packet.CmdProjectileThrow, packet.CmdProjectileExplode, packet.CmdStartGrenade, packet.CmdStopGrenade: // 160-163 — relay grenade throw/explode/windup
		s.handleProjectileRelay(p)
	case packet.CmdStartSniper: // 137 — scope open: set the ADS pose (PRI field 12) + relay
		s.handleStartSniper(p)
	case packet.CmdStopSniper: // 138 — scope close
		s.handleStopSniper(p)
	case packet.CmdChangeHeldItem: // 108
		s.handleChangeHeldItem(p)
	case packet.CmdEquip: // 119 — inventory slot swap (drag an item to another loadout slot)
		s.handleEquip(p)
	case packet.CmdPickupInventory: // 111 — pick up a ground-loot item
		s.handlePickup(p)
	case packet.CmdDropInventory: // 112 — drop a loadout weapon to the ground
		s.handleDrop(p)
	case packet.CmdUseInventory: // 113 — finished using a consumable (medkit heal-over-time)
		s.handleUseInventory(p)
	case packet.CmdTryUseInventory: // 131 — started channelling a consumable
		s.handleTryUseInventory(p)
	case packet.CmdEmote: // 369 — play emote: relay the animation to others
		s.handleEmote(p)
	case packet.CmdUseActiveSkill: // 244 — trigger active skill (Alok/Chrono/Skyler/etc.)
		s.handleUseActiveSkill(p)
	case packet.CmdStopActiveSkill: // 245 — active skill ended
		s.handleStopActiveSkill(p)
	case packet.CmdSyncActSkill: // 253 — active skill sync
		s.handleSyncActSkill(p)
	case packet.CmdBattleFlagReq: // 276 — client planted a flag-emote flag: spawn/replace the named world object
		s.handleBattleFlagReq(p)
	case packet.CmdEquipAttachment: // 122 — client's manual attachment equip (server auto-maxes)
		s.handleEquipAttachment(p)
	case packet.CmdUnequipAttachment: // 123 — never unequip; attachments stay locked on
		s.handleUnequipAttachment(p)
	case packet.CmdClientPos: // 1001
		s.handleClientPos(p)
	case packet.CmdPlayerQuitReq: // 191
		s.handlePlayerQuit(p)
	case packet.CmdStartRescue: // 142 — teammate began reviving a knocked player
		s.handleStartRescue(p)
	case packet.CmdStopRescue: // 143 — teammate stopped reviving
		s.handleStopRescue(p)
	case 320: // RUDP_MANUAL_ZONE_ENTEROREXIT — portal / zone enter/exit trigger
		s.handleManualZoneEnterOrExit(p)
	case packet.CmdGetOnStrop: // 198 — mount zipline
		s.handleGetOnStrop(p)
	case packet.CmdGetOffStrop: // 199 — dismount zipline
		s.handleGetOffStrop(p)
	case packet.CmdStartClimb: // 193 — climbing / vaulting obstacle
		s.handleStartClimb(p)
	case packet.CmdParachuteState: // 194 — parachute state
		s.handleParachuteState(p)
	case packet.CmdInteraction: // 390 — interaction
		s.handleInteraction(p)
	case packet.CmdTrainingRackSelect: // 330 — Training weapon rack: player hovered/selected a slot
		s.handleTrainingRackSelect(p)
	case packet.CmdTrainingUseRack: // 334 — Training weapon rack: player confirmed pick-up
		s.handleTrainingUseRack(p)
	// Benign client→server telemetry / notification packets that require no server
	// response. Silently consume them so the UNHANDLED log only surfaces genuinely
	// unknown commands (which could indicate a protocol regression).
	//
	// 280  RUDP_MANUAL_CHALLENGE        — manual-challenge notification (C→S only)
	// 306  RUDP_CLIENT_CLOTHES          — client reports its applied cosmetics (C→S telemetry)
	// 382  RUDP_PLAYER_INROOM          — client confirms it boarded the BR plane (C→S only, no reply needed)
	// 425  RUDP_SEND_MTPINFO            — MTP (matchmaking telemetry?) info packet (C→S)
	// 445  RUDP_SEND_MTPINFOEXT         — MTP extended info (C→S)
	case 280, 306, 382, 425, 445, 146:
		// no-op: known C→S notifications; no response required
		// 146 = RUDP_CONFIRM_SERVERFORCE_SYNC_PLAYER_STATE (client confirms teleport/force-sync receipt)
	default:
		s.handleUnknown(p)
	}
}

// handleHello answers HELLO / reconnect with S2C_Hello_Res. A cmd 5 reconnect is a
// mid-match transport re-handshake: the client is already in the running battle and
// does NOT re-post cmd 440, so the join packets (100/101/130) must NOT be resent —
// but our CS replication stream died with the old session, so resume it.
func (s *session) handleHello(p *packet.Packet) {
	res := packet.BuildHelloRes("libmadoka", 0, 0, false)
	s.sendHelloRes(res)
	log.Printf("[mm-udp] HELLO(cmd=%d) %v -> S2C_Hello_Res (%dB)", p.Cmd, s.remote, len(res))
	if p.Cmd == packet.CmdReconnect && s.match == nil {
		if s.player.AccountID == 0 {
			s.player = resolvePlayer("") // fallback player (EntityID=1, RepID 1000) — matches the original join
			s.initSkillState()
		}
		s.joined = true
		m := newMatch(s)
		matchManager.register(m)
		m.setupMatch(s) // arena / roster / round / bot — no re-join packets (client is already in-match)
		log.Printf("[mm-udp] reconnect mid-match -> solo resume (no re-join) %v", s.remote)
		s.startCSMatch()
		s.enqueue(s.resyncWalls) // redraw lost gloo walls on run()'s goroutine (cmd 220)
	}
}

// handlePing echoes the ping back unreliably to keep the client's ping timer alive.
func (s *session) handlePing(p *packet.Packet) {
	s.write(&packet.Packet{SendOption: packet.SendUnreliable, Cmd: packet.CmdPing, Flags: 0, Payload: p.Payload})
}

// handleJoinMatchPost handles cmd 440: decode the prepare_token, resolve the player,
// pick a spawn, answer the join (cmd 100/101/130), and start the CS state stream.
//
// NOTE: cmd 110 BattleStart is NOT used for Contra Squad — it triggers
// LoadMPBattleGame(CREATE_NEW_CONN) (leave waiting island), which just makes the CS
// client reconnect without unlocking movement. The GRI (cmd 901) is the movement
// driver; the authoritative spawn is the position in cmd 101 (see choosePlayerSpawn).
func (s *session) handleJoinMatchPost(p *packet.Packet) {
	s.player = resolvePlayer(s.prepareToken(p.Payload))
	s.initSkillState()
	s.joined = true

	// Anti-Cheat Ban Gate: reject banned players before admitting to match
	if antiCheat != nil && s.player.AccountID != 0 {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		banned, banRec, _ := antiCheat.BanManager().CheckBan(ctx, s.player.AccountID)
		cancel()
		if banned {
			reason := "Account is permanently banned"
			if banRec != nil && banRec.Reason != "" {
				reason = banRec.Reason
			}
			log.Printf("[mm-udp] JOIN_MATCH rejected for banned account=%d (reason: %s)", s.player.AccountID, reason)
			s.kick()
			return
		}
	}

	// Scene-switch reconnect: after cmd 110 (BattleStart) the client loads the battle scene on a NEW
	// UDP connection and re-posts cmd 440 with the same prepare_token. If the account already sits
	// in a started match, re-route it there (reconnectTakeover) instead of a fresh join — otherwise
	// the player respawns on the Waiting Island and the 45s countdown restarts forever.
	if matchManager.takeover(s) {
		return
	}
	matchManager.join(s) // Step 5b: route to a match (existing with room, else new) + admit
}

// handleJoinMatchPrepare handles cmd 439 (JOIN_MATCH_PREPARE): the client sends the
// prepare_token (JWT) here as [u32 totalLen][token chunk] when it is large. A small token
// skips 439 and rides entirely in cmd 440; a token too big for one packet is split, the
// bigger half here and the tail in cmd 440. We buffer this chunk (and its declared total
// length); handleJoinMatchPost reassembles the full token.
func (s *session) handleJoinMatchPrepare(p *packet.Packet) {
	if len(p.Payload) < 4 {
		return
	}
	chunkLen := binary.LittleEndian.Uint32(p.Payload[0:])
	chunk := p.Payload[4:]
	if chunkLen > 0 && int(chunkLen) < len(chunk) { // never keep more than declared
		chunk = chunk[:chunkLen]
	}
	s.prep439 = append([]byte(nil), chunk...)
	log.Printf("[mm-udp] JOIN_MATCH_PREPARE cmd=439 token chunk=%dB (declared %d) %v", len(s.prep439), chunkLen, s.remote)
}

// prepareToken reassembles the prepare_token (JWT) from the buffered cmd 439 chunk and
// the cmd 440 payload. It can arrive wholly in cmd 440 (small token), wholly in cmd 439,
// or split across 439 (bigger chunk) + 440 (tail). The 1.70 cmd 440 struct offsets don't
// line up, so scanning for the fixed JWT header marker is the reliable path.
func (s *session) prepareToken(payload440 []byte) string {
	if len(s.prep439) > 0 {
		tok := message.ExtractJWT(s.prep439) // chunk starts at the JWT header
		if tok == "" {
			tok = string(s.prep439) // no marker (raw token bytes) — take as-is
		}
		// The 439 chunk is the bigger half; when it isn't already a whole JWT the tail (the
		// rest of the signature) rides in cmd 440 as the last length-prefixed base64url
		// field, after the metadata. Append it to complete the token.
		if !message.IsCompleteJWT(tok) {
			tail := message.LastJWTField(payload440)
			tok += tail
			log.Printf("[mm-udp] JOIN prepare_token split: 439(%dB)+440 tail(%dB) -> %dB %v",
				len(s.prep439), len(tail), len(tok), s.remote)
		} else {
			log.Printf("[mm-udp] JOIN prepare_token whole in cmd 439 (%dB) %v", len(tok), s.remote)
		}
		return tok
	}
	if tok := message.ExtractJWT(payload440); tok != "" {
		log.Printf("[mm-udp] JOIN prepare_token found in cmd 440 by scan (%dB) %v", len(tok), s.remote)
		return tok
	}
	if req, err := message.ParseJoinMatchReq(payload440); err == nil && req.Token != "" {
		log.Printf("[mm-udp] JOIN prepare_token from cmd 440 struct field (%dB) %v", len(req.Token), s.remote)
		return req.Token
	}
	log.Printf("[mm-udp] JOIN no prepare_token; cmd440(%dB)=%x %v", len(payload440), payload440, s.remote)
	return ""
}

// The cmd-1001 movement state. The client's upstream is id(4) + a 36-byte CORE (pos(12)+moveDir(6)+
// targetDir(4)+velocity(6)+moveState(1)+flag(1)+aimDir(6)); a platform byte may or may not follow.
// The downstream relay entry is [u8 slot] ++ a 37-byte body (the core + a platform byte). See
// cs-movement-sync.
const (
	moveCoreLen = 36
	moveBodyLen = 37
)

// handleClientPos parses the client's per-tick position update (cmd 1001): it stores the local
// player's world position for the SafeZone out-of-zone check AND the full state body for the
// movement relay (Step 6). Payload leads with [id u32][X i32][Y i32][Z i32] (coords ×1000 mm),
// then dirs/velocity/state — 45 bytes on foot.
func (s *session) handleClientPos(p *packet.Packet) {
	if len(p.Payload) < 16 {
		return
	}
	x := int32(binary.LittleEndian.Uint32(p.Payload[4:]))
	y := int32(binary.LittleEndian.Uint32(p.Payload[8:]))
	z := int32(binary.LittleEndian.Uint32(p.Payload[12:]))
	pos := message.Vec3{X: float64(x) / 1000, Y: float64(y) / 1000, Z: float64(z) / 1000}
	s.playerPos = pos
	// BR landing detection: after the plane jump the client flies the plane path, jumps, and
	// parachutes down. Once its reported Y drops to the map's ground band (Y < 30.0m),
	// mark it REALLY landed — so the server skips the force-land fallback and skydive ends.
	if !s.brLanded && s.match != nil && s.match.isBR() && !s.match.brLandDeadline.IsZero() &&
		pos.Y >= 0.0 && pos.Y < 30.0 {
		s.brLanded = true
		s.highestFallY = pos.Y
		log.Printf("[mm-br] ent=%#x real landing detected at (%.1f,%.1f,%.1f) — skydive/parachute complete",
			s.entityID, pos.X, pos.Y, pos.Z)
	}

	// Fall damage: active only AFTER initial skydive landing and when not on zipline
	if s.brLanded && !s.onZipline && s.match != nil && s.match.isBR() {
		if pos.Y > s.highestFallY {
			s.highestFallY = pos.Y
		} else if s.highestFallY-pos.Y > 8.5 {
			fallDist := s.highestFallY - pos.Y
			fallDmg := uint16((fallDist - 8.5) * 10.0)
			if fallDmg > 120 {
				fallDmg = 120
			}
			s.highestFallY = pos.Y
			s.match.applyDamage(s.entityID, 0, fallDmg, 0)
			log.Printf("[mm-br] Fall damage: ent=%#x fell %.1fm -> took %d dmg", s.entityID, fallDist, fallDmg)
		}
	}
	// Keep the state body for the relay batch. Upstream = id(4) + 36-byte core (pos..aim); the
	// platform byte may or may not follow. Take the core from [4:40] and the platform from [40] if
	// present (else 0); the downstream entry is [slot] ++ this 37-byte body.
	if len(p.Payload) >= 4+moveCoreLen {
		if len(s.moveBody) != moveBodyLen {
			s.moveBody = make([]byte, moveBodyLen)
		}
		copy(s.moveBody, p.Payload[4:4+moveCoreLen])
		if len(p.Payload) > 4+moveCoreLen {
			s.moveBody[moveCoreLen] = p.Payload[4+moveCoreLen] // platform byte, if the client sent it
		} else {
			s.moveBody[moveCoreLen] = 0
		}
	}
	// The client's own send-seq rides in the wrapper's trailing u32 [41:45]; the FIRST one anchors
	// the relay seq (moveBase) — large enough to clear the client's per-pawn seq gate.
	if len(p.Payload) >= 45 && s.moveBase == 0 {
		s.moveBase = binary.LittleEndian.Uint32(p.Payload[41:45])
	}

	// Feed Anti-Cheat Movement, Velocity, and Aim Telemetry
	if antiCheat != nil && s.player.AccountID != 0 {
		aimDir := message.Vec3{}
		if len(p.Payload) >= 4+moveCoreLen {
			aimX := int16(binary.LittleEndian.Uint16(p.Payload[34:]))
			aimY := int16(binary.LittleEndian.Uint16(p.Payload[36:]))
			aimZ := int16(binary.LittleEndian.Uint16(p.Payload[38:]))
			aimDir = message.Vec3{X: float64(aimX) / 1000, Y: float64(aimY) / 1000, Z: float64(aimZ) / 1000}
		}
		isKnocked := false
		isDead := false
		if s.match != nil {
			isKnocked = (s.match.lifeOf(s.entityID) == lifeKnocked)
			isDead = (s.match.lifeOf(s.entityID) == lifeDead)
		}
		isParachuting := !s.brLanded && s.match != nil && s.match.isBR()
		antiCheat.ProcessMovement(
			s.player.AccountID,
			anticheat.Vec3{X: pos.X, Y: pos.Y, Z: pos.Z},
			anticheat.Vec3{X: aimDir.X, Y: aimDir.Y, Z: aimDir.Z},
			anticheat.Vec3{},
			0,
			s.firing,
			isParachuting,
			s.onZipline,
			false,
			isKnocked,
			isDead,
		)
	}

	if (s.player.MapID == 7 || s.player.GameMode == 23) {
		s.checkTrainingPortals(pos)
	}
}

// handlePlayerQuit handles cmd 191 (RUDP_PLAYER_QUIT_REQ): acknowledge with the quit
// result (cmd 192) and stop the CS sync loop so the server stops streaming GRI/PRI to
// a client that has left the match.
func (s *session) handlePlayerQuit(p *packet.Packet) {
	s.stopped.Store(true)
	s.sendDataLog(packet.CmdPlayerQuitRes, message.PlayerQuit(1), fmt.Sprintf("cmd=192 PlayerQuit payload=%x", p.Payload))
	if antiCheat != nil && s.player.AccountID != 0 {
		antiCheat.UnregisterSession(s.player.AccountID)
	}
	s.match.clearFlag(s.entityID) // despawn the quitter's flag (it never auto-removes client-side)
	s.match.removePlayer(s)       // drop from the roster; the match keeps running for the others
}

// handleStartRescue handles cmd 142 (RUDP_START_RESCURE): a teammate began reviving a knocked player.
// Payload (LE): [target u32][startMs u64].
func (s *session) handleStartRescue(p *packet.Packet) {
	if len(p.Payload) < 12 {
		return
	}
	target := binary.LittleEndian.Uint32(p.Payload[0:])
	startMs := binary.LittleEndian.Uint64(p.Payload[4:])
	s.match.startRescue(s.entityID, target, startMs)
}

// handleStopRescue handles cmd 143 (RUDP_STOP_RESCURE): the teammate stopped reviving. Payload: [target u32].
func (s *session) handleStopRescue(p *packet.Packet) {
	if len(p.Payload) < 4 {
		return
	}
	target := binary.LittleEndian.Uint32(p.Payload[0:])
	s.match.stopRescue(s.entityID, target)
}

func (s *session) checkTrainingPortals(pos message.Vec3) {
	if s.match == nil || !(s.player.MapID == 7 || s.player.GameMode == 23) {
		return
	}
	if time.Since(s.lastPortalTeleport) < 3*time.Second {
		return
	}

	// 1. Portal to Combat Zone (Left door, X < 56.0 while in main hall Z=8..24)
	if pos.X < 56.0 && pos.Z > 8.0 && pos.Z < 24.0 {
		s.lastPortalTeleport = time.Now()
		s.teleportTo(message.Vec3{X: 10.09, Y: 8.91, Z: 79.87}, message.Vec3{X: 0, Y: 0, Z: 1})
		log.Printf("[mm-udp] Proximity teleport to Combat Zone uid=%d", s.player.AccountID)
		return
	}

	// 2. Portal to Friendship / Social Island (Right door, X > 70.0 while in main hall Z=8..24)
	if pos.X > 70.0 && pos.Z > 8.0 && pos.Z < 24.0 {
		s.lastPortalTeleport = time.Now()
		s.teleportTo(message.Vec3{X: 58.62, Y: 11.22, Z: -15.03}, message.Vec3{X: 0, Y: 0, Z: -1})
		log.Printf("[mm-udp] Proximity teleport to Friendship / Social Island uid=%d", s.player.AccountID)
		return
	}

	// 3. Portal to Gloo Wall Training School (Back door, Z < 6.0)
	if pos.Z < 6.0 && pos.X > 57.0 && pos.X < 69.0 {
		s.lastPortalTeleport = time.Now()
		s.teleportTo(message.Vec3{X: 18.5, Y: 11.0, Z: -50.0}, message.Vec3{X: 0, Y: 0, Z: 1})
		log.Printf("[mm-udp] Proximity teleport to Gloo School uid=%d", s.player.AccountID)
		return
	}

	// 4. Portal to Target Shooting Range (Front door, Z > 26.0)
	if pos.Z > 26.0 && pos.X > 57.0 && pos.X < 69.0 {
		s.lastPortalTeleport = time.Now()
		s.teleportTo(message.Vec3{X: 63.25, Y: 11.51, Z: 40.0}, message.Vec3{X: 0, Y: 0, Z: 1})
		log.Printf("[mm-udp] Proximity teleport to Target Range uid=%d", s.player.AccountID)
		return
	}

	// 5. Exit Portals back to Training Armory room
	if (pos.X > 80.0 && pos.Z > 50.0) || (pos.X > 70.0 && pos.Z < -5.0) || (pos.X < 25.0 && pos.Z < -40.0) {
		s.lastPortalTeleport = time.Now()
		s.teleportTo(message.Vec3{X: 63.25, Y: 11.51, Z: 16.43}, message.Vec3{X: 0, Y: 0, Z: 1})
		log.Printf("[mm-udp] Proximity teleport back to Training Armory uid=%d", s.player.AccountID)
		return
	}
}

// handleManualZoneEnterOrExit handles cmd 320: player entered or exited a manual trigger zone (e.g. portals on AlphaIsland).
func (s *session) handleManualZoneEnterOrExit(p *packet.Packet) {
	log.Printf("[mm-udp] cmd=320 ManualZoneEnterOrExit playerPos=(%.2f, %.2f, %.2f) len=%d payload=%x",
		s.playerPos.X, s.playerPos.Y, s.playerPos.Z, len(p.Payload), p.Payload)

	if s.match == nil {
		return
	}

	// In Training Mode (AlphaIsland, MapID 7 or GameMode 23):
	if s.player.MapID == 7 || s.player.GameMode == 23 {
		zoneID := uint32(0)
		if len(p.Payload) >= 8 {
			zoneID = binary.LittleEndian.Uint32(p.Payload[4:8])
		}

		// 1. Portal to Combat Zone (Left door, LevelPortal1001 / LevelPortal1009 @ X < 58.0)
		if zoneID == 1001 || zoneID == 1009 || dist2D(s.playerPos, message.Vec3{X: 56.4, Y: 11.1, Z: 17.6}) < 12.0 || dist2D(s.playerPos, message.Vec3{X: 57.5, Y: 11.2, Z: 13.1}) < 12.0 || (s.playerPos.X < 58.0 && s.playerPos.Z > 10.0 && s.playerPos.Z < 22.0) {
			s.teleportTo(message.Vec3{X: 10.09, Y: 8.91, Z: 79.87}, message.Vec3{X: 0, Y: 0, Z: 1})
			log.Printf("[mm-udp] Teleported player %d to Combat Zone (zoneID=%d)", s.player.AccountID, zoneID)
			return
		}

		// 2. Portal to Social / Friendship Island (Right door, LevelPortal1002 / LevelPortal1012 @ X > 67.0)
		if zoneID == 1002 || zoneID == 1012 || dist2D(s.playerPos, message.Vec3{X: 68.6, Y: 11.1, Z: 12.3}) < 12.0 || dist2D(s.playerPos, message.Vec3{X: 69.4, Y: 11.2, Z: 17.6}) < 12.0 || (s.playerPos.X > 67.0 && s.playerPos.Z > 10.0 && s.playerPos.Z < 22.0) {
			s.teleportTo(message.Vec3{X: 58.62, Y: 11.22, Z: -15.03}, message.Vec3{X: 0, Y: 0, Z: -1})
			log.Printf("[mm-udp] Teleported player %d to Social / Friendship Island (zoneID=%d)", s.player.AccountID, zoneID)
			return
		}

		// 3. Portal to Gloo Wall Training School (Back/Side door, LevelPortal1003 / LevelPortal1010 @ Z < 8.0)
		if zoneID == 1003 || zoneID == 1010 || dist2D(s.playerPos, message.Vec3{X: 63.25, Y: 11.51, Z: 8.0}) < 10.0 || (s.playerPos.Z < 10.0 && s.playerPos.X > 58.0 && s.playerPos.X < 68.0) {
			s.teleportTo(message.Vec3{X: 18.5, Y: 11.0, Z: -50.0}, message.Vec3{X: 0, Y: 0, Z: 1})
			// Give player gloo walls to practice in the gloo wall school
			gUID := s.nextUID()
			s.clientUIDs[gUID] = lootItem{unique: gUID, data: glooDataID, count: 99}
			s.equipment = append(s.equipment, message.Equipment{Slot: message.SlotBuilding, Data: glooDataID, Unique: gUID})
			body := message.SyncInventory(s.player.EntityID, []message.InvItem{{Unique: gUID, Data: glooDataID, Count: 99}}, nil, s.equipment, s.itemOnHand)
			s.match.broadcastData(packet.CmdSyncInventory, body, "cmd=174 Gloo Wall Training practice kit")
			log.Printf("[mm-udp] Teleported player %d to Gloo Wall Training School", s.player.AccountID)
			return
		}

		// 4. Portal to Target Shooting Range (Back door @ Z > 22.0)
		if zoneID == 1004 || zoneID == 1008 || dist2D(s.playerPos, message.Vec3{X: 63.25, Y: 11.51, Z: 26.0}) < 10.0 || (s.playerPos.Z > 23.0 && s.playerPos.X > 58.0 && s.playerPos.X < 68.0) {
			s.teleportTo(message.Vec3{X: 63.25, Y: 11.51, Z: 40.0}, message.Vec3{X: 0, Y: 0, Z: 1})
			log.Printf("[mm-udp] Teleported player %d to Target Shooting Range", s.player.AccountID)
			return
		}

		// 5. Exit Portals back to Training Armory room
		if zoneID == 1007 || zoneID == 1011 || dist2D(s.playerPos, message.Vec3{X: 90.35, Y: 10.21, Z: 60.88}) < 15.0 || dist2D(s.playerPos, message.Vec3{X: 79.2, Y: 10.12, Z: -12.79}) < 15.0 || dist2D(s.playerPos, message.Vec3{X: 18.5, Y: 11.0, Z: -45.0}) < 10.0 {
			s.teleportTo(message.Vec3{X: 63.25, Y: 11.51, Z: 16.43}, message.Vec3{X: 0, Y: 0, Z: 1})
			log.Printf("[mm-udp] Teleported player %d back to Training Armory", s.player.AccountID)
			return
		}
	}
}

// trainingRackWeapon maps a Training weapon rack slot ID (the rackID field in cmd 330/334)
// to the weapon DataID or equipment/item DataID.
var trainingRackWeapon = map[uint32]byte{
	// Assault Rifles & DMRs
	1001: 2,  // AK47
	1002: 3,  // M4A1
	1003: 4,  // FAMAS
	1004: 5,  // AN94
	1005: 22, // SCAR
	1006: 23, // M14 EBR (DMR)
	1007: 24, // Groza
	1008: 25, // SVD
	1009: 26, // SKS
	1014: 27, // AUG
	1015: 28, // ParaFAL
	1016: 29, // Woodpecker
	// SMGs
	1010: 6,  // MP40
	1011: 7,  // UMP
	1012: 20, // VSS
	1013: 21, // Vector
	1017: 30, // MP5
	1018: 31, // P90
	1019: 32, // Thompson
	1024: 33, // MAC10
	// Shotguns
	1020: 9,  // M1887
	1021: 10, // SPAS12
	1022: 34, // M1014
	1023: 35, // MAG-7
	1025: 36, // Charge Buster
	// Sniper Rifles
	1030: 11, // AWM
	1031: 12, // Kar98k
	1032: 37, // M82B
	1033: 38, // Treatment Sniper
	// Pistols & Handguns
	1040: 8,  // Desert Eagle
	1041: 39, // USP
	1042: 40, // G18
	1043: 41, // M500
	1044: 42, // M1873
	1045: 43, // Mini Uzi
	// LMGs & Heavy Weapons
	1050: 13, // M60
	1051: 44, // M249
	1052: 45, // Kord
	// Melee
	1060: 1,  // Pan
	1061: 46, // Machete
	1062: 47, // Katana
	1063: 48, // Bat
	1064: 49, // Scythe
	// Armor (Vests)
	2001: 101, // Vest Lv 1
	2002: 102, // Vest Lv 2
	2003: 103, // Vest Lv 3
	2004: 104, // Vest Lv 4
	// Helmets
	2011: 111, // Helmet Lv 1
	2012: 112, // Helmet Lv 2
	2013: 113, // Helmet Lv 3
	2014: 114, // Helmet Lv 4
	// Backpacks
	2021: 121, // Backpack Lv 1
	2022: 122, // Backpack Lv 2
	2023: 123, // Backpack Lv 3
	// Consumables & Throwables
	3001: 201, // Medkit
	3002: 202, // Repair Kit
	3003: 203, // Inhaler
	3004: 204, // Super Med
	3005: 205, // Frag Grenade
	3006: 206, // Flashbang
	3007: 207, // Smoke Grenade
	3008: 208, // Gloo Wall
}

// handleTrainingRackSelect handles cmd 330 (RUDP_TRAINING_RACK_SELECT).
// The client sends this when the player hovers over or clicks a weapon rack slot.
// Payload: [entity u32][rackID u32][action u8].
func (s *session) handleTrainingRackSelect(p *packet.Packet) {
	if len(p.Payload) < 8 {
		return
	}
	rackID := binary.LittleEndian.Uint32(p.Payload[4:])
	log.Printf("[INVENTORY] cmd=330 TrainingRackSelect rackID=%d (Training hover)", rackID)
}

// handleTrainingUseRack handles cmd 334 (RUDP_TRAINING_USE_RACK).
// The client sends this when the player confirms picking a weapon or gear from a rack.
// Payload: [entity u32][rackID u32][action u8] where action=1=pick up, action=0=cancel.
func (s *session) handleTrainingUseRack(p *packet.Packet) {
	if len(p.Payload) < 8 {
		return
	}
	rackID := binary.LittleEndian.Uint32(p.Payload[4:])
	action := byte(0)
	if len(p.Payload) >= 9 {
		action = p.Payload[8]
	}
	log.Printf("[INVENTORY] cmd=334 TrainingUseRack rackID=%d action=%d player=%d", rackID, action, s.player.AccountID)

	if action == 0 {
		return // cancel: player moved away without confirming
	}
	if s.match == nil || !(s.player.MapID == 7 || s.player.GameMode == 23) {
		return // only valid in Training mode
	}
	itemData, ok := trainingRackWeapon[rackID]
	if !ok {
		log.Printf("[INVENTORY] TrainingUseRack: rackID=%d (unmapped)", rackID)
		return
	}

	// Handle Armor / Helmet / Backpack
	if itemData >= 101 && itemData <= 104 {
		// Armor Vest (301, 302, 303, 309)
		vestData := uint32(301) + uint32(itemData-101)
		if itemData == 104 {
			vestData = 309
		}
		s.equipArmor(vestData, message.SlotVest)
		log.Printf("[INVENTORY] Player %d equipped Vest dataID=%d", s.player.AccountID, vestData)
		return
	}
	if itemData >= 111 && itemData <= 114 {
		// Helmet (304, 305, 306, 310)
		helmetData := uint32(304) + uint32(itemData-111)
		if itemData == 114 {
			helmetData = 310
		}
		s.equipArmor(helmetData, message.SlotHelmet)
		log.Printf("[INVENTORY] Player %d equipped Helmet dataID=%d", s.player.AccountID, helmetData)
		return
	}
	if itemData >= 121 && itemData <= 123 {
		// Backpack
		s.backpack = int(itemData - 120)
		log.Printf("[INVENTORY] Player %d equipped Backpack Lv %d", s.player.AccountID, s.backpack)
		return
	}

	// Handle Weapon grant
	s.giveTrainingWeapon(itemData)
}

// giveTrainingWeapon grants a single weapon (by DataID) to the player in Training mode,
// replacing any existing Primary1 weapon. It adds the item to the server's inventory
// tracking (clientUIDs + equipment) and sends cmd 174 + cmd 124 (attachments) to the client.
func (s *session) giveTrainingWeapon(data byte) {
	if s.match == nil {
		return
	}
	wUID := s.nextUID()
	wData := uint32(data)
	mag := loadedMagFor(wData, SkinForWeapon(wData, s.player.Slots))
	ammoData := weaponAmmo[wData] // rifle=201, smg=205, pistol=202, sniper=203, shotgun=204

	// Remove any existing Primary1 weapon from client tracking
	if old, ok := s.weapons[message.SlotPrimary1]; ok && old.unique != 0 {
		delete(s.clientUIDs, old.unique)
	}

	// Update server state
	s.clientUIDs[wUID] = lootItem{unique: wUID, data: wData, count: 1, runtime: mag}
	s.weapons[message.SlotPrimary1] = csWeapon{slot: message.SlotPrimary1, data: wData, unique: wUID, ammo: ammoData}
	s.itemOnHand = wUID

	// Rebuild equipment list with new Primary1 slot
	newEquip := make([]message.Equipment, 0, len(s.equipment))
	for _, e := range s.equipment {
		if e.Slot != message.SlotPrimary1 {
			newEquip = append(newEquip, e)
		}
	}
	newEquip = append(newEquip, message.Equipment{Slot: message.SlotPrimary1, Data: wData, Unique: wUID})
	s.equipment = newEquip

	// Build the inventory sync: weapon + full ammo reserve
	inv := []message.InvItem{{Unique: wUID, Data: wData, Count: 1, Runtime: mag}}
	if ammoData != 0 {
		inv = append(inv, s.giveAmmoStacks(ammoData)...)
	}

	attach, equips := s.buildWeaponAttachments(wUID, wData)
	body := message.SyncInventory(s.player.EntityID, inv, attach, s.equipment, s.itemOnHand)
	s.match.broadcastData(packet.CmdSyncInventory, body,
		fmt.Sprintf("cmd=174 TrainingRack weapon data=%d uid=%d", data, wUID))
	s.sendAttachEquips(equips)
	log.Printf("[mm-udp] TrainingUseRack: gave weapon data=%d ammo=%d uid=%d to player %d", data, ammoData, wUID, s.player.AccountID)
}

// teleportTo forces an authoritative teleport (cmd 145) of this session's pawn.
func (s *session) teleportTo(targetPos, targetFace message.Vec3) {
	fromPos := s.playerPos
	s.playerPos = targetPos
	s.player.SpawnPos = targetPos
	s.player.SpawnFace = targetFace
	s.match.tpSeq++
	body := message.ForceTeleport(s.player.EntityID, s.match.tpSeq, targetPos, targetFace, 0)
	s.match.broadcastData(packet.CmdTeleport, body,
		fmt.Sprintf("cmd=145 Teleport ent=%#x to (%.2f, %.2f, %.2f)", s.player.EntityID, targetPos.X, targetPos.Y, targetPos.Z))

	// Register legitimate server teleport in Anti-Cheat whitelist
	if antiCheat != nil && s.player.AccountID != 0 {
		antiCheat.TeleportRegistry().RegisterTeleport(
			s.player.AccountID,
			anticheat.Vec3{X: fromPos.X, Y: fromPos.Y, Z: fromPos.Z},
			anticheat.Vec3{X: targetPos.X, Y: targetPos.Y, Z: targetPos.Z},
			"server_teleport_cmd145",
			25.0,
			6*time.Second,
		)
	}
}

// handleGetOnStrop handles cmd 198: player mounted a zipline.
func (s *session) handleGetOnStrop(p *packet.Packet) {
	log.Printf("[mm-udp] cmd=198 GetOnStrop (Zipline mount) ent=%#x len=%d payload=%x", s.entityID, len(p.Payload), p.Payload)
	s.onZipline = true
	// Reply confirmation to the mounting player so client begins sliding
	s.sendData(packet.CmdGetOnStrop, p.Payload)
	if s.match != nil {
		s.match.broadcastExcept(packet.CmdGetOnStrop, p.Payload, s)
	}
}

// handleGetOffStrop handles cmd 199: player dismounted a zipline.
func (s *session) handleGetOffStrop(p *packet.Packet) {
	log.Printf("[mm-udp] cmd=199 GetOffStrop (Zipline dismount) ent=%#x len=%d payload=%x", s.entityID, len(p.Payload), p.Payload)
	s.onZipline = false
	s.highestFallY = s.playerPos.Y // reset fall tracking on dismount
	// Reply confirmation to the dismounting player
	s.sendData(packet.CmdGetOffStrop, p.Payload)
	if s.match != nil {
		s.match.broadcastExcept(packet.CmdGetOffStrop, p.Payload, s)
	}
}

// handleStartClimb handles cmd 193: player began climbing or vaulting an obstacle.
func (s *session) handleStartClimb(p *packet.Packet) {
	log.Printf("[mm-udp] cmd=193 StartClimb ent=%#x len=%d payload=%x", s.entityID, len(p.Payload), p.Payload)
	if s.match != nil {
		s.match.broadcastExcept(packet.CmdStartClimb, p.Payload, s)
	}
}

// handleParachuteState handles cmd 194: parachute deployment / glide state update.
func (s *session) handleParachuteState(p *packet.Packet) {
	log.Printf("[mm-udp] cmd=194 ParachuteState ent=%#x len=%d payload=%x", s.entityID, len(p.Payload), p.Payload)
	if s.match != nil {
		s.match.broadcastExcept(packet.CmdParachuteState, p.Payload, s)
	}
}

// handleInteraction handles cmd 390: generic object interaction relay.
func (s *session) handleInteraction(p *packet.Packet) {
	log.Printf("[mm-udp] cmd=390 Interaction ent=%#x len=%d payload=%x", s.entityID, len(p.Payload), p.Payload)
	if s.match != nil {
		s.match.broadcastExcept(packet.CmdInteraction, p.Payload, s)
	}
}

// handleUnknown logs an unrecognised packet with its full payload for RE.
func (s *session) handleUnknown(p *packet.Packet) {
	if p.Cmd == packet.CmdSyncServerTime {
		return
	}
	log.Printf("[mm-udp] %v UNHANDLED cmd=%d so=%d seq=%d order=%d flags=%d len=%d payload=%x",
		s.remote, p.Cmd, p.SendOption, p.SeqID, p.OrderID, p.Flags, len(p.Payload), p.Payload)
}
