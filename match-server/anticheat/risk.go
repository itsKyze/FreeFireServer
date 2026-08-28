package anticheat

import (
	"sync"
	"time"
)

// PlayerRiskState tracks the accumulated risk score, active signals, and evaluation status for a player.
type PlayerRiskState struct {
	mu           sync.RWMutex
	AccountID    uint64
	PlayerName   string
	MatchID      uint64
	SessionID    string
	Score        float64
	Confidence   float64
	SignalCounts map[CheatType]int
	RecentScores []float64
	LastSignalAt time.Time
	LastDecayAt  time.Time
	Signals      []DetectionSignal
	ActionTaken  ActionType
	Banned       bool
}

// NewPlayerRiskState initializes a fresh risk state.
func NewPlayerRiskState(accountID uint64, name string, matchID uint64, sessionID string) *PlayerRiskState {
	now := time.Now()
	return &PlayerRiskState{
		AccountID:    accountID,
		PlayerName:   name,
		MatchID:      matchID,
		SessionID:    sessionID,
		SignalCounts: make(map[CheatType]int),
		LastDecayAt:  now,
		ActionTaken:  ActionNormal,
	}
}

// AddSignal adds a new detection signal, applies confidence-weighted score accumulation, and returns the recommended action.
func (r *PlayerRiskState) AddSignal(signal DetectionSignal, cfg *Config) ActionType {
	r.mu.Lock()
	defer r.mu.Unlock()

	now := time.Now()
	r.applyDecay(now)

	r.SignalCounts[signal.Type]++
	r.Signals = append(r.Signals, signal)
	if len(r.Signals) > 100 {
		// Keep last 100 signals
		r.Signals = r.Signals[len(r.Signals)-100:]
	}
	r.LastSignalAt = now

	// Calculate weighted score contribution:
	// score * confidence, boosted if the same violation type is repeated
	repeatCount := r.SignalCounts[signal.Type]
	multiplier := 1.0
	if repeatCount > 1 {
		multiplier = 1.0 + (float64(repeatCount-1) * 0.25)
		if multiplier > 2.5 {
			multiplier = 2.5
		}
	}

	deltaScore := signal.Score * signal.Confidence * multiplier
	r.Score += deltaScore
	if r.Score > 100.0 {
		r.Score = 100.0
	}

	// Update running confidence: weighted average with signal confidence
	if r.Confidence == 0 {
		r.Confidence = signal.Confidence
	} else {
		r.Confidence = (r.Confidence*0.7) + (signal.Confidence*0.3)
	}

	return r.evaluateAction(cfg)
}

// applyDecay applies gradual risk score reduction if no new suspicious events occurred recently.
func (r *PlayerRiskState) applyDecay(now time.Time) {
	if r.LastDecayAt.IsZero() {
		r.LastDecayAt = now
		return
	}

	elapsed := now.Sub(r.LastDecayAt)
	if elapsed < 5*time.Second {
		return
	}

	// Decay: -2 points per 5 seconds of clean play, down to 0
	intervals := float64(elapsed / (5 * time.Second))
	decay := intervals * 2.0
	if r.Score > decay {
		r.Score -= decay
	} else {
		r.Score = 0
	}
	r.LastDecayAt = now
}

// evaluateAction determines the action based on the current score and confidence against config thresholds.
func (r *PlayerRiskState) evaluateAction(cfg *Config) ActionType {
	if r.Banned {
		return ActionPermanentBan
	}

	if r.Score >= cfg.ScoreBan && r.Confidence >= cfg.MinConfidence {
		if cfg.BanEnabled {
			r.ActionTaken = ActionPermanentBan
			r.Banned = true
			return ActionPermanentBan
		}
		if cfg.KickEnabled {
			r.ActionTaken = ActionKick
			return ActionKick
		}
	}

	if r.Score >= cfg.ScoreCritical {
		if cfg.KickEnabled {
			r.ActionTaken = ActionKick
			return ActionKick
		}
		r.ActionTaken = ActionWarning
		return ActionWarning
	}

	if r.Score >= cfg.ScoreHigh {
		r.ActionTaken = ActionWarning
		return ActionWarning
	}

	if r.Score >= cfg.ScoreMonitor {
		r.ActionTaken = ActionMonitor
		return ActionMonitor
	}

	r.ActionTaken = ActionNormal
	return ActionNormal
}

// GetStatus returns the current risk score, confidence, and action.
func (r *PlayerRiskState) GetStatus() (float64, float64, ActionType) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.applyDecay(time.Now())
	return r.Score, r.Confidence, r.ActionTaken
}

// GetSignals returns a copy of recorded signals.
func (r *PlayerRiskState) GetSignals() []DetectionSignal {
	r.mu.RLock()
	defer r.mu.RUnlock()
	copied := make([]DetectionSignal, len(r.Signals))
	copy(copied, r.Signals)
	return copied
}

// Reset clears the risk score.
func (r *PlayerRiskState) Reset() {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.Score = 0
	r.Confidence = 0
	r.SignalCounts = make(map[CheatType]int)
	r.Signals = nil
	r.ActionTaken = ActionNormal
	r.Banned = false
}
