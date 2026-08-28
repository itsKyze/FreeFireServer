package anticheat

import (
	"fmt"
	"sync"
	"time"
)

// RateLimiter implements a sliding window token-bucket rate limiter per session.
type RateLimiter struct {
	mu            sync.Mutex
	maxPackets    int
	maxBytes      int
	windowStart   time.Time
	packetCount   int
	byteCount     int
	consecViolate int
}

// NewRateLimiter creates a RateLimiter.
func NewRateLimiter(maxPackets, maxBytes int) *RateLimiter {
	if maxPackets <= 0 {
		maxPackets = 120
	}
	if maxBytes <= 0 {
		maxBytes = 65536
	}
	return &RateLimiter{
		maxPackets:  maxPackets,
		maxBytes:    maxBytes,
		windowStart: time.Now(),
	}
}

// Allow evaluates an incoming packet against the rate limits.
func (rl *RateLimiter) Allow(packetBytes int) (bool, *DetectionSignal) {
	rl.mu.Lock()
	defer rl.mu.Unlock()

	now := time.Now()
	if now.Sub(rl.windowStart) >= time.Second {
		// Reset 1-second window
		rl.windowStart = now
		rl.packetCount = 0
		rl.byteCount = 0
	}

	rl.packetCount++
	rl.byteCount += packetBytes

	// Check limits
	if rl.packetCount > rl.maxPackets || rl.byteCount > rl.maxBytes {
		rl.consecViolate++
		confidence := 0.80
		score := 40.0
		if rl.consecViolate > 3 {
			confidence = 0.95
			score = 80.0
		}
		sig := &DetectionSignal{
			Type:       CheatPacketFlood,
			Score:      score,
			Confidence: confidence,
			Reason:     fmt.Sprintf("UDP packet flood: %d pkts/sec, %d bytes/sec (limit: %d pkts, %d bytes)", rl.packetCount, rl.byteCount, rl.maxPackets, rl.maxBytes),
			Evidence: map[string]interface{}{
				"packets_sec":    rl.packetCount,
				"bytes_sec":      rl.byteCount,
				"consec_violate": rl.consecViolate,
			},
			Timestamp: now,
		}
		return false, sig
	}

	if rl.consecViolate > 0 {
		rl.consecViolate--
	}
	return true, nil
}
