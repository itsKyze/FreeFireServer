package anticheat

import (
	"sync"
	"time"
)

// TelemetryBuffer is a thread-safe ring buffer storing recent TelemetryEntry records for a player.
type TelemetryBuffer struct {
	mu      sync.RWMutex
	entries []TelemetryEntry
	maxSize int
	head    int
	count   int
}

// NewTelemetryBuffer initializes a ring buffer with the given capacity.
func NewTelemetryBuffer(maxSize int) *TelemetryBuffer {
	if maxSize <= 0 {
		maxSize = 1200
	}
	return &TelemetryBuffer{
		entries: make([]TelemetryEntry, maxSize),
		maxSize: maxSize,
	}
}

// Record appends a new telemetry snapshot to the buffer.
func (b *TelemetryBuffer) Record(entry TelemetryEntry) {
	b.mu.Lock()
	defer b.mu.Unlock()

	if entry.Timestamp.IsZero() {
		entry.Timestamp = time.Now()
	}

	b.entries[b.head] = entry
	b.head = (b.head + 1) % b.maxSize
	if b.count < b.maxSize {
		b.count++
	}
}

// Snapshot returns all recorded entries in chronological order.
func (b *TelemetryBuffer) Snapshot() []TelemetryEntry {
	b.mu.RLock()
	defer b.mu.RUnlock()

	if b.count == 0 {
		return nil
	}

	result := make([]TelemetryEntry, b.count)
	if b.count < b.maxSize {
		copy(result, b.entries[:b.count])
	} else {
		// Ring wrapped around: oldest is at b.head, newest is at b.head - 1
		part1 := b.entries[b.head:]
		part2 := b.entries[:b.head]
		copy(result, part1)
		copy(result[len(part1):], part2)
	}
	return result
}

// SnapshotWindow returns entries recorded within [now - duration, now].
func (b *TelemetryBuffer) SnapshotWindow(d time.Duration) []TelemetryEntry {
	all := b.Snapshot()
	if len(all) == 0 {
		return nil
	}

	cutoff := time.Now().Add(-d)
	var filtered []TelemetryEntry
	for _, e := range all {
		if e.Timestamp.After(cutoff) || e.Timestamp.Equal(cutoff) {
			filtered = append(filtered, e)
		}
	}
	return filtered
}

// Last returns the most recent TelemetryEntry or nil if empty.
func (b *TelemetryBuffer) Last() *TelemetryEntry {
	b.mu.RLock()
	defer b.mu.RUnlock()

	if b.count == 0 {
		return nil
	}

	idx := (b.head - 1 + b.maxSize) % b.maxSize
	entry := b.entries[idx]
	return &entry
}

// Count returns the number of active entries in the buffer.
func (b *TelemetryBuffer) Count() int {
	b.mu.RLock()
	defer b.mu.RUnlock()
	return b.count
}

// Clear resets the ring buffer.
func (b *TelemetryBuffer) Clear() {
	b.mu.Lock()
	defer b.mu.Unlock()
	b.head = 0
	b.count = 0
}
