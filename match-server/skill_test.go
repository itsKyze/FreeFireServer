package main

import (
	"testing"
	"time"

	"libmadoka/match-server/packet"
)

// helper to create a mock session with a test match
func newTestSkillSession(skillID uint32, slots []uint32) *session {
	s := &session{
		entityID: playerEntityID,
		repID:    playerRepID,
		team:     1,
		player: joinPlayer{
			AccountID: 123456,
			EntityID:  playerEntityID,
			Name:      "SkillTester",
			Slots:     slots,
		},
		equippedActiveSkillID: skillID,
	}

	m := &Match{
		settings: matchSettings{maxHP: 200, roundsToWin: 4, maxRound: 7},
		hp:       map[uint32]uint16{playerEntityID: 150},
		life:     map[uint32]lifeState{playerEntityID: lifeAlive},
		players:  []*session{s},
	}
	s.match = m
	s.initSkillState()
	return s
}

// Test 1: READY -> USE -> ACTIVE
func TestSkillActivationReadyToActive(t *testing.T) {
	s := newTestSkillSession(2006, []uint32{2006, 406, 206, 1306}) // Alok equipped

	if s.skillState.State != SkillStateReady {
		t.Fatalf("expected state READY, got %s", s.skillState.State)
	}

	res := s.ActivateActiveSkill(2006, 1, nil)
	if !res.Accepted {
		t.Fatalf("expected activation accepted, got reason: %s", res.Reason)
	}

	if s.skillState.State != SkillStateActive {
		t.Fatalf("expected state ACTIVE, got %s", s.skillState.State)
	}

	if s.skillState.SkillID != 2006 {
		t.Fatalf("expected skillID 2006, got %d", s.skillState.SkillID)
	}

	if s.skillState.DurationMs != 10000 || s.skillState.CooldownMs != 45000 {
		t.Fatalf("unexpected duration/cooldown: %d / %d", s.skillState.DurationMs, s.skillState.CooldownMs)
	}
}

// Test 2: ACTIVE -> USE AGAIN -> REJECT
func TestSkillBlockedWhileActive(t *testing.T) {
	s := newTestSkillSession(2006, []uint32{2006})
	res1 := s.ActivateActiveSkill(2006, 1, nil)
	if !res1.Accepted {
		t.Fatalf("first activation failed")
	}

	// Immediate second activation attempt
	res2 := s.ActivateActiveSkill(2006, 2, nil)
	if res2.Accepted {
		t.Fatalf("expected second activation to be rejected while ACTIVE")
	}
	if res2.Reason != RejectAlreadyActive {
		t.Fatalf("expected RejectAlreadyActive, got %s", res2.Reason)
	}
}

// Test 3: COOLDOWN -> USE -> REJECT
func TestSkillBlockedWhileOnCooldown(t *testing.T) {
	s := newTestSkillSession(2006, []uint32{2006})
	s.ActivateActiveSkill(2006, 1, nil)

	// Advance time past effect duration (10s) -> transitions to COOLDOWN
	afterEffect := s.skillState.ActivatedAt.Add(10100 * time.Millisecond)
	s.stepSkill(afterEffect)

	if s.skillState.State != SkillStateCooldown {
		t.Fatalf("expected state COOLDOWN, got %s", s.skillState.State)
	}

	// Try to activate while on cooldown
	res := s.ActivateActiveSkill(2006, 2, nil)
	if res.Accepted {
		t.Fatalf("expected activation on cooldown to be rejected")
	}
	if res.Reason != RejectOnCooldown {
		t.Fatalf("expected RejectOnCooldown, got %s", res.Reason)
	}
}

// Test 4: COOLDOWN EXPIRES -> READY
func TestSkillCooldownExpiryToReady(t *testing.T) {
	s := newTestSkillSession(2006, []uint32{2006})
	s.ActivateActiveSkill(2006, 1, nil)

	// Advance time past effect (10s)
	t1 := s.skillState.ActivatedAt.Add(10100 * time.Millisecond)
	s.stepSkill(t1)
	if s.skillState.State != SkillStateCooldown {
		t.Fatalf("expected state COOLDOWN, got %s", s.skillState.State)
	}

	// Advance time past cooldown (10s + 45s = 55s + 200ms)
	t2 := s.skillState.ActivatedAt.Add(55200 * time.Millisecond)
	s.stepSkill(t2)

	if s.skillState.State != SkillStateReady {
		t.Fatalf("expected state READY after cooldown expiry, got %s", s.skillState.State)
	}

	// Can now activate again
	res := s.ActivateActiveSkill(2006, 2, nil)
	if !res.Accepted {
		t.Fatalf("expected skill to be usable again after cooldown, got: %s", res.Reason)
	}
}

// Test 5: DUPLICATE UDP ACTIVATION -> SINGLE ACTIVATION ONLY
func TestSkillIdempotentDuplicatePacket(t *testing.T) {
	s := newTestSkillSession(3206, []uint32{3206}) // Skyler (+25 instant HP)
	s.match.hp[playerEntityID] = 100

	p := &packet.Packet{SeqID: 42, Payload: []byte{0x01, 0x00, 0x00, 0x01, 0x86, 0x0c, 0x00, 0x00}} // ent=1, skill=3206

	// First packet
	s.handleUseActiveSkill(p)
	hp1 := s.match.hp[playerEntityID]
	if hp1 != 125 { // 100 + 25
		t.Fatalf("expected HP 125, got %d", hp1)
	}

	// Duplicate retransmitted UDP packet with same sequence
	s.handleUseActiveSkill(p)
	hp2 := s.match.hp[playerEntityID]
	if hp2 != 125 {
		t.Fatalf("duplicate packet should NOT apply heal again, got HP %d", hp2)
	}
}

// Test 6: UNKNOWN SKILL ID -> REJECT
func TestSkillRejectUnknownID(t *testing.T) {
	s := newTestSkillSession(999999, []uint32{999999})
	res := s.ActivateActiveSkill(999999, 1, nil)
	if res.Accepted {
		t.Fatalf("expected unknown skill ID to be rejected")
	}
	if res.Reason != RejectUnknownSkill {
		t.Fatalf("expected RejectUnknownSkill, got %s", res.Reason)
	}
}

// Test 7: PASSIVE SKILL THAT IS NOT THE EQUIPPED ACTIVE SKILL -> REJECT
func TestSkillRejectPassiveAsActive(t *testing.T) {
	s := newTestSkillSession(2006, []uint32{2006}) // Alok equipped in the active slot
	res := s.ActivateActiveSkill(406, 1, nil)      // Kelly (passive) requested
	if res.Accepted {
		t.Fatalf("expected passive skill used as active to be rejected")
	}
	if res.Reason != RejectNotActiveSkill {
		t.Fatalf("expected RejectNotActiveSkill, got %s", res.Reason)
	}
}

// Test 8: DEAD PLAYER -> REJECT
func TestSkillRejectDeadPlayer(t *testing.T) {
	s := newTestSkillSession(2006, []uint32{2006})
	s.match.life[playerEntityID] = lifeDead

	res := s.ActivateActiveSkill(2006, 1, nil)
	if res.Accepted {
		t.Fatalf("dead player should not be able to activate skill")
	}
	if res.Reason != RejectPlayerDead {
		t.Fatalf("expected RejectPlayerDead, got %s", res.Reason)
	}
}

// Test 9: ROUND RESET / RESPAWN -> RESTORE READY
func TestSkillResetState(t *testing.T) {
	s := newTestSkillSession(3006, []uint32{3006}) // Chrono
	s.ActivateActiveSkill(3006, 1, nil)

	if s.skillState.State != SkillStateActive {
		t.Fatalf("expected ACTIVE")
	}

	// Reset skill state (round transition / respawn)
	s.ResetSkillState("round_revive")

	if s.skillState.State != SkillStateReady {
		t.Fatalf("expected state READY after reset, got %s", s.skillState.State)
	}

	if s.skillState.SkillID != 3006 {
		t.Fatalf("expected skillID preserved as 3006, got %d", s.skillState.SkillID)
	}
}

// Test 10: HEAL OVER TIME (HoT) STEP
func TestSkillHealOverTimeTick(t *testing.T) {
	s := newTestSkillSession(2006, []uint32{2006}) // Alok (+5 HP/sec for 5s)
	s.match.hp[playerEntityID] = 100

	s.ActivateActiveSkill(2006, 1, nil)

	start := s.skillState.ActivatedAt

	// Tick 1s later (+5 HP)
	s.stepSkill(start.Add(1100 * time.Millisecond))
	if s.match.hp[playerEntityID] != 105 {
		t.Fatalf("expected HP 105 after 1s, got %d", s.match.hp[playerEntityID])
	}

	// Tick 2s later (+5 HP -> 110)
	s.stepSkill(start.Add(2100 * time.Millisecond))
	if s.match.hp[playerEntityID] != 110 {
		t.Fatalf("expected HP 110 after 2s, got %d", s.match.hp[playerEntityID])
	}
}

// Test 11: PROFILE LOADOUT RECOGNIZES CHRONO (No Alok overwrite)
func TestSkillProfileSnapshot(t *testing.T) {
	// Player equipped Chrono (3006) + Kelly (406) + Andrew (206) + Antonio (1306)
	s := newTestSkillSession(0, []uint32{3006, 406, 206, 1306})

	if s.equippedActiveSkillID != 3006 {
		t.Fatalf("expected equippedActiveSkillID 3006 (Chrono), got %d", s.equippedActiveSkillID)
	}

	res := s.ActivateActiveSkill(0, 1, nil) // 0 = use equipped
	if !res.Accepted {
		t.Fatalf("expected activation of equipped skill accepted")
	}

	if res.SkillID != 3006 {
		t.Fatalf("expected Chrono (3006) activated, got %d", res.SkillID)
	}
}

// Test 12: TEN CONSECUTIVE ACTIVATION AND COOLDOWN CYCLES
func TestSkillTenConsecutiveCycles(t *testing.T) {
	s := newTestSkillSession(2006, []uint32{2006})

	simulatedNow := time.Now()

	for cycle := 1; cycle <= 10; cycle++ {
		// 1. Must be READY
		if s.skillState.State != SkillStateReady {
			t.Fatalf("cycle %d: expected READY before activation, got %s", cycle, s.skillState.State)
		}

		// 2. Activate
		res := s.ActivateActiveSkill(2006, uint16(cycle*10), nil)
		if !res.Accepted {
			t.Fatalf("cycle %d: activation rejected: %s", cycle, res.Reason)
		}

		// 3. Step through 5s active effect
		simulatedNow = s.skillState.ActivatedAt.Add(10100 * time.Millisecond)
		s.stepSkill(simulatedNow)

		if s.skillState.State != SkillStateCooldown {
			t.Fatalf("cycle %d: expected COOLDOWN after effect ends, got %s", cycle, s.skillState.State)
		}

		// 4. Step through 45s cooldown
		simulatedNow = s.skillState.ActivatedAt.Add(55200 * time.Millisecond)
		s.stepSkill(simulatedNow)

		if s.skillState.State != SkillStateReady {
			t.Fatalf("cycle %d: expected READY after cooldown ends, got %s", cycle, s.skillState.State)
		}
	}
}

// Regression: the lobby equips level-1 skill 2201 (group 22) in slot 0. It must resolve to the
// group's definition instead of falling back to Alok and rejecting 2201 as UNKNOWN_SKILL.
func TestSkillLevelVariantResolvesToGroup(t *testing.T) {
	s := newTestSkillSession(0, []uint32{2201, 0, 0, 0, 907000010})
	if s.equippedActiveSkillID != 2201 {
		t.Fatalf("expected equipped skill 2201 from slot 0, got %d", s.equippedActiveSkillID)
	}
	res := s.ActivateActiveSkill(2201, 1, nil)
	if !res.Accepted {
		t.Fatalf("expected 2201 accepted, got %s", res.Reason)
	}
	if s.skillState.CooldownMs == 0 || s.skillState.DurationMs == 0 {
		t.Fatalf("expected cooldown/duration from group def, got %d/%d", s.skillState.DurationMs, s.skillState.CooldownMs)
	}
}

// An equipped active skill whose group is not in skillDB still cycles READY->ACTIVE->COOLDOWN.
func TestSkillUnknownEquippedGroupUsesDefault(t *testing.T) {
	s := newTestSkillSession(0, []uint32{9901})
	res := s.ActivateActiveSkill(9901, 1, nil)
	if !res.Accepted {
		t.Fatalf("expected equipped unknown-group skill accepted, got %s", res.Reason)
	}
	// A different unknown skill that is not equipped is still rejected.
	s2 := newTestSkillSession(0, []uint32{9901})
	if r := s2.ActivateActiveSkill(9801, 1, nil); r.Accepted || r.Reason != RejectUnknownSkill {
		t.Fatalf("expected non-equipped unknown skill rejected, got %+v", r)
	}
}

// Full cycle: ACTIVE -> COOLDOWN after duration -> READY after cooldown, then usable again.
func TestSkillFullCooldownCycle(t *testing.T) {
	s := newTestSkillSession(0, []uint32{2201})
	if !s.ActivateActiveSkill(2201, 1, nil).Accepted {
		t.Fatal("activation failed")
	}
	start := s.skillState.ActivatedAt
	s.stepSkill(start.Add(time.Duration(s.skillState.DurationMs) * time.Millisecond))
	if s.skillState.State != SkillStateCooldown {
		t.Fatalf("expected COOLDOWN, got %s", s.skillState.State)
	}
	if r := s.ActivateActiveSkill(2201, 2, nil); r.Accepted {
		t.Fatal("expected rejection during cooldown")
	}
	s.stepSkill(s.skillState.CooldownEndsAt)
	if s.skillState.State != SkillStateReady {
		t.Fatalf("expected READY, got %s", s.skillState.State)
	}
	if !s.ActivateActiveSkill(2201, 3, nil).Accepted {
		t.Fatal("expected reuse after cooldown")
	}
}

// Test 13: EARLY STOP -> TRANSITIONS TO COOLDOWN WITH CORRECT TIMING
func TestSkillEarlyStop(t *testing.T) {
	s := newTestSkillSession(606, []uint32{606}) // Wukong (15s dur, 200s CD)
	if !s.ActivateActiveSkill(606, 1, nil).Accepted {
		t.Fatal("activation failed")
	}
	if s.skillState.State != SkillStateActive {
		t.Fatalf("expected state ACTIVE, got %s", s.skillState.State)
	}

	// Player shoots or stops bush early via cmd 245
	s.handleStopActiveSkill(&packet.Packet{Cmd: packet.CmdStopActiveSkill})

	if s.skillState.State != SkillStateCooldown {
		t.Fatalf("expected state COOLDOWN after early stop, got %s", s.skillState.State)
	}
	if s.skillState.CooldownEndsAt.IsZero() {
		t.Fatal("expected CooldownEndsAt to be set after early stop")
	}
}

// Test 14: DOWNED / KILLED CANCELS ACTIVE SKILL
func TestSkillDownedCancellation(t *testing.T) {
	s := newTestSkillSession(2006, []uint32{2006})
	if !s.ActivateActiveSkill(2006, 1, nil).Accepted {
		t.Fatal("activation failed")
	}

	// Player is knocked
	s.onDownedOrKilled("knocked")

	if s.skillState.State != SkillStateCooldown {
		t.Fatalf("expected state COOLDOWN after knock, got %s", s.skillState.State)
	}
}

// Test 15: WUKONG DOWNING AN ENEMY RESETS COOLDOWN TO READY
func TestWukongDownedRefresh(t *testing.T) {
	s := newTestSkillSession(606, []uint32{606})
	s.ActivateActiveSkill(606, 1, nil)
	s.handleStopActiveSkill(&packet.Packet{Cmd: packet.CmdStopActiveSkill})

	if s.skillState.State != SkillStateCooldown {
		t.Fatalf("expected state COOLDOWN, got %s", s.skillState.State)
	}

	// Wukong downs an enemy -> cooldown resets
	s.onEnemyDowned()

	if s.skillState.State != SkillStateReady {
		t.Fatalf("expected state READY after Wukong downed enemy, got %s", s.skillState.State)
	}
}

// Test 16: TRAINING GROUND COOLDOWN CAP (max 10s for practice)
func TestSkillTrainingCooldownCap(t *testing.T) {
	s := newTestSkillSession(606, []uint32{606}) // Wukong normally 200s CD
	s.match.training = true

	res := s.ActivateActiveSkill(606, 1, nil)
	if !res.Accepted {
		t.Fatalf("expected activation accepted in training")
	}
	if s.skillState.CooldownMs != 10000 {
		t.Fatalf("expected training cooldown capped at 10000ms, got %dms", s.skillState.CooldownMs)
	}
}

// Test 17: EARLY TOGGLE-OFF CANCELLATION FOR SUSTAINED SKILLS (Wukong, Orion, etc.)
func TestSkillEarlyToggleCancel(t *testing.T) {
	s := newTestSkillSession(606, []uint32{606})
	res := s.ActivateActiveSkill(606, 1, nil)
	if !res.Accepted {
		t.Fatalf("expected initial activation accepted")
	}
	if s.skillState.State != SkillStateActive {
		t.Fatalf("expected ACTIVE state")
	}

	// Move time 500ms forward
	s.skillState.ActivatedAt = time.Now().Add(-500 * time.Millisecond)

	// Second tap toggles off early
	res2 := s.ActivateActiveSkill(606, 2, nil)
	if !res2.Accepted || res2.State != SkillStateCooldown {
		t.Fatalf("expected early toggle off to COOLDOWN, got %+v", res2)
	}
	if s.skillState.State != SkillStateCooldown {
		t.Fatalf("expected session state COOLDOWN, got %s", s.skillState.State)
	}
}



// cmd 246's float is the status start time on the client's CurrentServerTime clock, not a
// duration: a skill sent 20s into the match must carry ~20, whatever its duration is.
func TestSkillClockIsMatchServerTime(t *testing.T) {
	if got := (&Match{}).skillClock(); got != 0 {
		t.Fatalf("skillClock before match start = %v, want 0", got)
	}
	m := &Match{matchStart: time.Now().Add(-20 * time.Second)}
	if got := m.skillClock(); got < 19.5 || got > 20.5 {
		t.Fatalf("skillClock 20s into the match = %v, want ~20", got)
	}
}

// The client sends cmd 244 only for its active-slot skill. A group skillDB lists as
// passive (Otho 3801 in the live log) must still cycle when it is the equipped one.
func TestSkillEquippedPassiveGroupIsTrusted(t *testing.T) {
	s := newTestSkillSession(3801, []uint32{3801})
	res := s.ActivateActiveSkill(3801, 1, nil)
	if !res.Accepted {
		t.Fatalf("equipped active-slot skill 3801 rejected: %s", res.Reason)
	}
}
