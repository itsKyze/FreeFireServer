package anticheat

import (
	"context"
	"fmt"
	"log"
	"sync"
	"time"
)

// SessionAntiCheat holds the anti-cheat telemetry and detector states for one active player session.
type SessionAntiCheat struct {
	AccountID   uint64
	OpenID      string
	PlayerName  string
	MatchID     uint64
	SessionID   string
	RateLimiter *RateLimiter
	Telemetry   *TelemetryBuffer
	RiskState   *PlayerRiskState
	Movement    *MovementState
	Aim         *AimState
	Fire        *WeaponFireState
	Wallbangs   int
	CreatedAt   time.Time
}

// Manager is the central Anti-Cheat orchestrator.
type Manager struct {
	cfg         *Config
	storage     Storage
	discord     *DiscordReporter
	teleportReg *TeleportRegistry
	teleportDet *TeleportDetector
	movementDet *MovementDetector
	aimDet      *AimDetector
	combatDet   *CombatDetector
	fireDet     *FireRateDetector
	wallhackDet *WallhackDetector
	evidenceMgr *EvidenceManager
	banMgr      *BanManager

	sessionsMu sync.RWMutex
	sessions   map[uint64]*SessionAntiCheat // AccountID -> SessionAntiCheat
}

// NewManager creates a fully initialized AntiCheat Manager.
func NewManager(cfg *Config, storage Storage, kickFn KickCallback, busRevokeFn BusRevokeCallback) *Manager {
	if cfg == nil {
		cfg = LoadConfig()
	}

	discord := NewDiscordReporter(cfg)
	teleportReg := NewTeleportRegistry()
	teleportDet := NewTeleportDetector(teleportReg)
	movementDet := NewMovementDetector(teleportReg)
	aimDet := NewAimDetector()
	combatDet := NewCombatDetector()
	fireDet := NewFireRateDetector()
	wallhackDet := NewWallhackDetector()
	evidenceMgr := NewEvidenceManager()
	banMgr := NewBanManager(storage, discord, kickFn, busRevokeFn)

	m := &Manager{
		cfg:         cfg,
		storage:     storage,
		discord:     discord,
		teleportReg: teleportReg,
		teleportDet: teleportDet,
		movementDet: movementDet,
		aimDet:      aimDet,
		combatDet:   combatDet,
		fireDet:     fireDet,
		wallhackDet: wallhackDet,
		evidenceMgr: evidenceMgr,
		banMgr:      banMgr,
		sessions:    make(map[uint64]*SessionAntiCheat),
	}

	return m
}

// Config returns the configuration.
func (m *Manager) Config() *Config {
	return m.cfg
}

// Storage returns the storage interface.
func (m *Manager) Storage() Storage {
	return m.storage
}

// BanManager returns the ban manager.
func (m *Manager) BanManager() *BanManager {
	return m.banMgr
}

// TeleportRegistry returns the teleport whitelist registry.
func (m *Manager) TeleportRegistry() *TeleportRegistry {
	return m.teleportReg
}

// SyncServerTeleport registers a server-authorized movement / spawn / teleport and resets the movement tracker
// so that initial spawns, scene changes, waiting island drops, and portals never trigger false positive detections.
func (m *Manager) SyncServerTeleport(accountID uint64, from, to Vec3, reason string) {
	if accountID == 0 {
		return
	}
	m.teleportReg.RegisterTeleport(accountID, from, to, reason, 50.0, 10*time.Second)

	s := m.GetSession(accountID)
	if s != nil && s.Movement != nil {
		s.Movement.LastPos = to
		s.Movement.LastTime = time.Now()
		s.Movement.RollingSpeeds = nil
		s.Movement.LastSpeed = 0
		s.Movement.SustainedSpeedSec = 0
	}
	log.Printf("[ANTICHEAT] Server teleport registered uid=%d reason=%q to=(%.1f,%.1f,%.1f)",
		accountID, reason, to.X, to.Y, to.Z)
}

// RegisterSession attaches anti-cheat tracking to a player joining a match.
func (m *Manager) RegisterSession(accountID uint64, openID, playerName string, matchID uint64, sessionID string) *SessionAntiCheat {
	m.sessionsMu.Lock()
	defer m.sessionsMu.Unlock()

	s := &SessionAntiCheat{
		AccountID:   accountID,
		OpenID:      openID,
		PlayerName:  playerName,
		MatchID:     matchID,
		SessionID:   sessionID,
		RateLimiter: NewRateLimiter(m.cfg.MaxPacketsPerSec, m.cfg.MaxBytesPerSec),
		Telemetry:   NewTelemetryBuffer(m.cfg.MaxTelemetrySamples),
		RiskState:   NewPlayerRiskState(accountID, playerName, matchID, sessionID),
		Movement:    NewMovementState(),
		Aim:         NewAimState(),
		Fire:        NewWeaponFireState(),
		CreatedAt:   time.Now(),
	}

	m.sessions[accountID] = s
	return s
}

// UnregisterSession cleans up session telemetry and frees memory on match quit / disconnect.
func (m *Manager) UnregisterSession(accountID uint64) {
	m.sessionsMu.Lock()
	defer m.sessionsMu.Unlock()

	if s, exists := m.sessions[accountID]; exists {
		s.Telemetry.Clear()
		delete(m.sessions, accountID)
	}
	m.teleportReg.Clear(accountID)
}

// GetSession returns the active session tracker for an account.
func (m *Manager) GetSession(accountID uint64) *SessionAntiCheat {
	m.sessionsMu.RLock()
	defer m.sessionsMu.RUnlock()
	return m.sessions[accountID]
}

// ProcessPacketInbound checks rate limits and packet flood per session.
func (m *Manager) ProcessPacketInbound(accountID uint64, packetBytes int) bool {
	if !m.cfg.Enabled || !m.cfg.PacketEnabled {
		return true
	}

	s := m.GetSession(accountID)
	if s == nil {
		return true
	}

	allow, sig := s.RateLimiter.Allow(packetBytes)
	if sig != nil {
		m.handleSignal(s, *sig, Vec3{}, nil, 0)
	}
	return allow
}

// ProcessMovement evaluates movement packets (cmd 1001), checks teleport and speed hacks, and records telemetry.
func (m *Manager) ProcessMovement(accountID uint64, currentPos, currentAim, currentVel Vec3, moveState uint8, isFiring, isParachuting, onZipline, inVehicle, isKnocked, isDead bool) {
	if !m.cfg.Enabled {
		return
	}

	s := m.GetSession(accountID)
	if s == nil {
		return
	}

	now := time.Now()
	prevPos := s.Movement.LastPos
	prevTime := s.Movement.LastTime
	dt := now.Sub(prevTime)

	// Record telemetry
	s.Telemetry.Record(TelemetryEntry{
		Timestamp: now,
		Position:  currentPos,
		Velocity:  currentVel,
		AimDir:    currentAim,
		MoveState: moveState,
		Firing:    isFiring,
	})

	// 1. Teleport Check
	if m.cfg.MovementEnabled && !prevTime.IsZero() {
		if sig := m.teleportDet.CheckTeleport(accountID, prevPos, currentPos, dt, isParachuting, onZipline, inVehicle); sig != nil {
			m.handleSignal(s, *sig, currentPos, nil, 0)
		}
	}

	// 2. Speed & Movement State Check
	if m.cfg.MovementEnabled {
		if sig := m.movementDet.CheckMovement(accountID, s.Movement, currentPos, now, isParachuting, onZipline, inVehicle, isKnocked, isDead); sig != nil {
			m.handleSignal(s, *sig, currentPos, nil, 0)
		}
	}

	// 3. Aim Snap Check
	if m.cfg.AimEnabled {
		if sig := m.aimDet.CheckAimSnap(s.Aim, currentAim, now, isFiring); sig != nil {
			m.handleSignal(s, *sig, currentPos, nil, 0)
		}
	}
}

// ProcessDamageEvent evaluates cmd 106 (RUDP_TAKE_DAMAGE) hits and weapon behavior.
func (m *Manager) ProcessDamageEvent(attackerID, victimID uint64, attackerPos, victimPos Vec3, weaponID uint32, damage uint16, bodyPart uint8, isAttackerAlive, isVictimAlive bool) uint16 {
	if !m.cfg.Enabled {
		return damage
	}

	s := m.GetSession(attackerID)
	if s == nil {
		return damage
	}

	now := time.Now()
	// Record telemetry
	s.Telemetry.Record(TelemetryEntry{
		Timestamp:      now,
		Position:       attackerPos,
		WeaponID:       weaponID,
		TargetEntityID: uint32(victimID),
		TargetPos:      &victimPos,
		Damage:         damage,
		Action:         "TAKE_DAMAGE",
	})

	// 1. Combat Validation Check
	if m.cfg.CombatEnabled {
		sig, sanitizedDmg := m.combatDet.ValidateHit(attackerID, victimID, attackerPos, victimPos, weaponID, damage, bodyPart, isAttackerAlive, isVictimAlive)
		if sig != nil {
			m.handleSignal(s, *sig, attackerPos, &victimPos, weaponID)
			return sanitizedDmg
		}
	}

	// 2. Wallhack Check
	if m.cfg.WallhackEnabled {
		if sig := m.wallhackDet.CheckLineOfSight(attackerPos, victimPos, weaponID, &s.Wallbangs); sig != nil {
			m.handleSignal(s, *sig, attackerPos, &victimPos, weaponID)
		}
	}

	// 3. Aim Consistency & Headshot Ratio Check
	if m.cfg.AimEnabled {
		isHead := (bodyPart == 1)
		dist := attackerPos.Distance(victimPos)
		if sig := m.aimDet.RecordHit(s.Aim, uint32(victimID), isHead, dist); sig != nil {
			m.handleSignal(s, *sig, attackerPos, &victimPos, weaponID)
		}
	}

	return damage
}

// ProcessWeaponFire evaluates cmd 104 (start fire) and rate of fire.
func (m *Manager) ProcessWeaponFire(accountID uint64, weaponID uint32, isKnocked, isDead bool) {
	if !m.cfg.Enabled || !m.cfg.FireRateEnabled {
		return
	}

	s := m.GetSession(accountID)
	if s == nil {
		return
	}

	now := time.Now()
	if sig := m.fireDet.CheckShot(s.Fire, weaponID, now, isKnocked, isDead); sig != nil {
		m.handleSignal(s, *sig, s.Movement.LastPos, nil, weaponID)
	}
}

// ProcessReloadStart records reload start.
func (m *Manager) ProcessReloadStart(accountID uint64) {
	if s := m.GetSession(accountID); s != nil {
		m.fireDet.OnReloadStart(s.Fire, time.Now())
	}
}

// ProcessReloadFinish records reload completion.
func (m *Manager) ProcessReloadFinish(accountID uint64) {
	if s := m.GetSession(accountID); s != nil {
		m.fireDet.OnReloadFinish(s.Fire)
	}
}

// handleSignal processes a detection signal through the risk engine, triggers bans/kicks, saves evidence, and notifies Discord.
func (m *Manager) handleSignal(s *SessionAntiCheat, sig DetectionSignal, pos Vec3, targetPos *Vec3, weaponID uint32) {
	action := s.RiskState.AddSignal(sig, m.cfg)

	log.Printf("[anticheat] signal: account=%d name=%q cheat=%s score=%.1f conf=%.2f action=%s reason=%q",
		s.AccountID, s.PlayerName, sig.Type, s.RiskState.Score, s.RiskState.Confidence, action, sig.Reason)

	// Save detection to database asynchronously
	go func() {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		if m.storage != nil {
			_ = m.storage.RecordDetection(ctx, &sig, s.AccountID, s.MatchID, "", action)
		}
	}()

	// If Action requires Evidence & Enforcement (Warning, Kick, Permanent Ban):
	if action == ActionPermanentBan || action == ActionKick || action == ActionWarning {
		telemetryWindow := s.Telemetry.SnapshotWindow(time.Duration(m.cfg.TelemetryWindowSeconds) * time.Second)
		signals := s.RiskState.GetSignals()

		ev, err := m.evidenceMgr.BuildEvidence(
			s.AccountID, s.OpenID, s.PlayerName, s.MatchID, s.SessionID,
			sig.Type, s.RiskState.Score, s.RiskState.Confidence, sig.Reason,
			signals, pos, targetPos, weaponID, telemetryWindow,
		)
		if err != nil {
			log.Printf("[anticheat] build evidence err: %v", err)
			return
		}

		if action == ActionPermanentBan {
			go func() {
				ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
				defer cancel()
				_ = m.banMgr.BanPlayer(ctx, s.AccountID, s.OpenID, s.PlayerName, sig.Type, sig.Reason, ev)
			}()
		} else if action == ActionKick {
			// Immediate Kick
			if m.banMgr.kickFn != nil {
				m.banMgr.kickFn(s.AccountID, fmt.Sprintf("Anti-Cheat Ejection: %s", sig.Reason))
			}
			if m.discord != nil {
				m.discord.SendDetectionAlert(ev, ActionKick)
			}
		} else if action == ActionWarning {
			if m.discord != nil && s.RiskState.Score >= m.cfg.ScoreHigh {
				m.discord.SendDetectionAlert(ev, ActionWarning)
			}
		}
	}
}
