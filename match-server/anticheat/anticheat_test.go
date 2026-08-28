package anticheat

import (
	"context"
	"sync"
	"testing"
	"time"
)

// MockStorage implements Storage in memory for tests.
type MockStorage struct {
	mu         sync.RWMutex
	Bans       map[uint64]*BanRecord
	Evidence   map[string]*Evidence
	Detections []DetectionSignal
	Actions    []AuditAction
}

func NewMockStorage() *MockStorage {
	return &MockStorage{
		Bans:     make(map[uint64]*BanRecord),
		Evidence: make(map[string]*Evidence),
	}
}

func (m *MockStorage) EnsureSchema(ctx context.Context) error { return nil }

func (m *MockStorage) IsAccountBanned(ctx context.Context, accountID uint64) (bool, *BanRecord, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	if b, ok := m.Bans[accountID]; ok && b.IsActive {
		return true, b, nil
	}
	return false, nil, nil
}

func (m *MockStorage) SaveEvidence(ctx context.Context, ev *Evidence) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.Evidence[ev.ID] = ev
	return nil
}

func (m *MockStorage) RecordDetection(ctx context.Context, d *DetectionSignal, accountID, matchID uint64, evidenceID string, action ActionType) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.Detections = append(m.Detections, *d)
	return nil
}

func (m *MockStorage) RecordAction(ctx context.Context, action *AuditAction) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.Actions = append(m.Actions, *action)
	return nil
}

func (m *MockStorage) ExecutePermanentBan(ctx context.Context, ban *BanRecord, ev *Evidence) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.Bans[ban.AccountID] = ban
	if ev != nil {
		m.Evidence[ev.ID] = ev
	}
	return nil
}

func (m *MockStorage) UnbanAccount(ctx context.Context, accountID uint64, unbannedBy, reason string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if b, ok := m.Bans[accountID]; ok {
		b.IsActive = false
		now := time.Now()
		b.UnbannedAt = &now
		b.UnbannedBy = unbannedBy
		b.UnbanReason = reason
	}
	return nil
}

func (m *MockStorage) GetRecentDetections(ctx context.Context, limit int) ([]DetectionSignal, error) {
	return m.Detections, nil
}

func (m *MockStorage) GetRecentBans(ctx context.Context, limit int) ([]BanRecord, error) {
	var list []BanRecord
	for _, b := range m.Bans {
		list = append(list, *b)
	}
	return list, nil
}

func (m *MockStorage) GetEvidence(ctx context.Context, evidenceID string) (*Evidence, error) {
	if ev, ok := m.Evidence[evidenceID]; ok {
		return ev, nil
	}
	return nil, nil
}

func (m *MockStorage) GetPlayerHistory(ctx context.Context, accountID uint64) (map[string]interface{}, error) {
	isBanned, b, _ := m.IsAccountBanned(ctx, accountID)
	return map[string]interface{}{
		"account_id": accountID,
		"is_banned":  isBanned,
		"ban_record": b,
	}, nil
}

func TestNormalMovementNoFalsePositive(t *testing.T) {
	reg := NewTeleportRegistry()
	detector := NewMovementDetector(reg)
	state := NewMovementState()

	pos1 := Vec3{X: 10.0, Y: 10.0, Z: 10.0}
	t1 := time.Now()
	detector.CheckMovement(1001, state, pos1, t1, false, false, false, false, false)

	// Normal sprint: moving 1.5m in 200ms (~7.5 m/s)
	pos2 := Vec3{X: 11.5, Y: 10.0, Z: 10.0}
	t2 := t1.Add(200 * time.Millisecond)
	sig := detector.CheckMovement(1001, state, pos2, t2, false, false, false, false, false)

	if sig != nil {
		t.Fatalf("expected no detection for normal sprint, got: %v", sig)
	}
}

func TestSpeedHackDetection(t *testing.T) {
	reg := NewTeleportRegistry()
	detector := NewMovementDetector(reg)
	state := NewMovementState()

	pos1 := Vec3{X: 0.0, Y: 10.0, Z: 0.0}
	t1 := time.Now()
	detector.CheckMovement(1002, state, pos1, t1, false, false, false, false, false)

	// Impossible speed: moving 80m in 1 second (80 m/s)
	pos2 := Vec3{X: 80.0, Y: 10.0, Z: 0.0}
	t2 := t1.Add(1 * time.Second)
	sig := detector.CheckMovement(1002, state, pos2, t2, false, false, false, false, false)

	if sig == nil {
		t.Fatal("expected speed hack detection, got nil")
	}
	if sig.Type != CheatSpeed {
		t.Fatalf("expected cheat type %s, got %s", CheatSpeed, sig.Type)
	}
	if sig.Score < 70.0 {
		t.Fatalf("expected high score for 80m/s speed hack, got %.1f", sig.Score)
	}
}

func TestTeleportAndServerWhitelist(t *testing.T) {
	reg := NewTeleportRegistry()
	telDetector := NewTeleportDetector(reg)

	from := Vec3{X: 10.0, Y: 10.0, Z: 10.0}
	to := Vec3{X: 100.0, Y: 10.0, Z: 100.0}

	// 1. Unauthorized jump -> Detected
	sig := telDetector.CheckTeleport(1003, from, to, 50*time.Millisecond, false, false, false)
	if sig == nil {
		t.Fatal("expected teleport detection for unauthorized 127m jump")
	}
	if sig.Type != CheatTeleport {
		t.Fatalf("expected %s, got %s", CheatTeleport, sig.Type)
	}

	// 2. Server authorized teleport -> Whitelisted, NO false positive
	reg.RegisterTeleport(1003, from, to, "portal", 15.0, 3*time.Second)
	sigWhitelisted := telDetector.CheckTeleport(1003, from, to, 50*time.Millisecond, false, false, false)
	if sigWhitelisted != nil {
		t.Fatalf("expected whitelisted teleport to pass, got: %v", sigWhitelisted)
	}
}

func TestFireRateDetection(t *testing.T) {
	detector := NewFireRateDetector()
	state := NewWeaponFireState()

	now := time.Now()
	// First AWM sniper shot (weapon ID = 11)
	detector.CheckShot(state, 11, now, false, false)

	// Second AWM shot after only 50ms (minimum allowed is 800ms)
	rapidShotTime := now.Add(50 * time.Millisecond)
	sig := detector.CheckShot(state, 11, rapidShotTime, false, false)

	if sig == nil {
		t.Fatal("expected rapid fire detection for AWM at 50ms interval")
	}
	if sig.Type != CheatFireRate {
		t.Fatalf("expected %s, got %s", CheatFireRate, sig.Type)
	}
}

func TestCombatValidation(t *testing.T) {
	detector := NewCombatDetector()

	// 1. Impossible damage value (9999 HP)
	sig, sanitizedDmg := detector.ValidateHit(1001, 1002, Vec3{X: 0, Y: 0, Z: 0}, Vec3{X: 10, Y: 0, Z: 10}, 3, 9999, 1, true, true)
	if sig == nil {
		t.Fatal("expected detection for 9999 damage")
	}
	if sanitizedDmg != 0 {
		t.Fatalf("expected sanitized damage to be 0, got %d", sanitizedDmg)
	}

	// 2. Weapon Range violation (shotgun at 300m)
	sigRange, _ := detector.ValidateHit(1001, 1002, Vec3{X: 0, Y: 0, Z: 0}, Vec3{X: 300, Y: 0, Z: 0}, 9, 100, 2, true, true)
	if sigRange == nil {
		t.Fatal("expected weapon range violation for shotgun at 300m")
	}
}

func TestPacketRateLimiter(t *testing.T) {
	limiter := NewRateLimiter(50, 10000)

	// Send 40 packets -> Allowed
	for i := 0; i < 40; i++ {
		allow, _ := limiter.Allow(100)
		if !allow {
			t.Fatalf("packet %d should have been allowed", i)
		}
	}

	// Flood another 30 packets -> Over limit of 50 -> Signal generated
	var floodSig *DetectionSignal
	for i := 0; i < 30; i++ {
		allow, sig := limiter.Allow(100)
		if !allow && sig != nil {
			floodSig = sig
		}
	}

	if floodSig == nil {
		t.Fatal("expected rate limit violation on packet flood")
	}
	if floodSig.Type != CheatPacketFlood {
		t.Fatalf("expected %s, got %s", CheatPacketFlood, floodSig.Type)
	}
}

func TestFullBanLifecycleAndReplay(t *testing.T) {
	storage := NewMockStorage()
	kickedAccount := uint64(0)
	kickFn := func(accID uint64, reason string) {
		kickedAccount = accID
	}

	cfg := LoadConfig()
	cfg.BanEnabled = true
	cfg.ScoreBan = 75.0
	cfg.MinConfidence = 0.80

	manager := NewManager(cfg, storage, kickFn, nil)

	accountID := uint64(999888)
	manager.RegisterSession(accountID, "open-999", "BadActor", 555, "sess-1")

	// Trigger extreme speed hack
	manager.ProcessMovement(accountID, Vec3{X: 10, Y: 10, Z: 10}, Vec3{X: 0, Y: 0, Z: 1}, Vec3{}, 0, false, false, false, false, false, false)
	time.Sleep(50 * time.Millisecond)
	manager.ProcessMovement(accountID, Vec3{X: 300, Y: 10, Z: 10}, Vec3{X: 0, Y: 0, Z: 1}, Vec3{}, 0, false, false, false, false, false, false)

	// Wait up to 1 second for async ban completion
	ctx := context.Background()
	var isBanned bool
	var banRec *BanRecord
	for i := 0; i < 20; i++ {
		time.Sleep(50 * time.Millisecond)
		isBanned, banRec, _ = manager.BanManager().CheckBan(ctx, accountID)
		if isBanned {
			break
		}
	}
	if !isBanned {
		t.Fatal("expected account to be permanently banned")
	}
	if banRec == nil || !banRec.Permanent {
		t.Fatal("expected permanent ban record")
	}
	if kickedAccount != accountID {
		t.Fatalf("expected immediate kick for account %d, got %d", accountID, kickedAccount)
	}

	// Test Unban API
	err := manager.BanManager().UnbanPlayer(ctx, accountID, "AdminTester", "Testing unban flow")
	if err != nil {
		t.Fatalf("unban failed: %v", err)
	}

	isBannedAfter, _, _ := manager.BanManager().CheckBan(ctx, accountID)
	if isBannedAfter {
		t.Fatal("expected account to be unbanned after UnbanPlayer")
	}
}
