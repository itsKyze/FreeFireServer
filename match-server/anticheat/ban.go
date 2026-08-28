package anticheat

import (
	"context"
	"fmt"
	"log"
	"sync"
	"time"
)

// KickCallback defines a function to kick an active player session from the running match.
type KickCallback func(accountID uint64, reason string)

// BusRevokeCallback defines a function to broadcast session revocation via Redis event bus.
type BusRevokeCallback func(accountID uint64, reason string)

// BanManager coordinates permanent account banning, persistence, in-game ejection, and Discord alerts.
type BanManager struct {
	storage     Storage
	discord     *DiscordReporter
	kickFn      KickCallback
	busRevokeFn BusRevokeCallback
	mu          sync.Mutex
}

// NewBanManager creates a BanManager.
func NewBanManager(storage Storage, discord *DiscordReporter, kickFn KickCallback, busRevokeFn BusRevokeCallback) *BanManager {
	return &BanManager{
		storage:     storage,
		discord:     discord,
		kickFn:      kickFn,
		busRevokeFn: busRevokeFn,
	}
}

// CheckBan returns true if the account is currently banned.
func (bm *BanManager) CheckBan(ctx context.Context, accountID uint64) (bool, *BanRecord, error) {
	if bm.storage == nil || accountID == 0 {
		return false, nil, nil
	}
	return bm.storage.IsAccountBanned(ctx, accountID)
}

// BanPlayer permanently bans an account, saves evidence, kicks the player immediately from any match, broadcasts session revocation, and notifies Discord.
func (bm *BanManager) BanPlayer(ctx context.Context, accountID uint64, openID, playerName string, cheatType CheatType, reason string, ev *Evidence) error {
	bm.mu.Lock()
	defer bm.mu.Unlock()

	log.Printf("[anticheat-ban] executing permanent ban for account=%d name=%q cheat=%s reason=%q", accountID, playerName, cheatType, reason)

	evidenceID := ""
	if ev != nil {
		evidenceID = ev.ID
	}

	banRecord := &BanRecord{
		AccountID:  accountID,
		OpenID:     openID,
		Reason:     reason,
		CheatType:  cheatType,
		EvidenceID: evidenceID,
		Permanent:  true,
		BannedBy:   "anticheat-engine",
		CreatedAt:  time.Now(),
		IsActive:   true,
	}

	// 1. Persist Permanent Ban atomically in PostgreSQL
	if bm.storage != nil {
		if err := bm.storage.ExecutePermanentBan(ctx, banRecord, ev); err != nil {
			log.Printf("[anticheat-ban] DB permanent ban failed: %v", err)
			return fmt.Errorf("execute permanent ban in db: %w", err)
		}
	}

	// 2. Immediate Kick from Active Match (local instance)
	if bm.kickFn != nil {
		bm.kickFn(accountID, fmt.Sprintf("Anti-Cheat Permanent Ban: %s", reason))
	}

	// 3. Broadcast Session Revocation via Redis Event Bus (all fleet nodes)
	if bm.busRevokeFn != nil {
		bm.busRevokeFn(accountID, fmt.Sprintf("Anti-Cheat Ban: %s", reason))
	}

	// 4. Send Asynchronous Discord Notification
	if bm.discord != nil && ev != nil {
		bm.discord.SendDetectionAlert(ev, ActionPermanentBan)
	}

	log.Printf("[anticheat-ban] permanent ban completed successfully for account=%d", accountID)
	return nil
}

// UnbanPlayer removes an active ban and updates moderation records.
func (bm *BanManager) UnbanPlayer(ctx context.Context, accountID uint64, unbannedBy, reason string) error {
	bm.mu.Lock()
	defer bm.mu.Unlock()

	log.Printf("[anticheat-ban] unbanning account=%d by %s (reason: %s)", accountID, unbannedBy, reason)
	if bm.storage == nil {
		return fmt.Errorf("no storage configured")
	}
	return bm.storage.UnbanAccount(ctx, accountID, unbannedBy, reason)
}
