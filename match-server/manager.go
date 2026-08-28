package main

import (
	"log"
	"sync"
	"time"
)

// maxPlayers caps a CS match's roster at the user's 8-player limit; the minimum of 2 comes for
// free because a lone human always has the enemy bot for company. The MatchManager enforces the
// cap when routing a joining player (Step 4b wires the routing; until Step 5 there is only ever
// one human per match, so the cap is not yet exercised).
const maxPlayers = 8

// MatchManager owns every live Match in the process and routes a joining player to one: an
// existing match with a free slot, else a fresh match. Step 4b introduces it as the central
// registry (the match list was implicit in main.go's sessions map before); Step 5 uses join()
// to drop a second player into an existing match; Step 7 reaps finished matches from it.
//
// mu guards the match list. It is touched from the receive goroutine at join/registration time,
// NEVER from a match's run() loop (a match never reaches across to another), so it never
// contends with the lock-free single-owner model inside a match.
type MatchManager struct {
	mu      sync.Mutex
	matches []MatchHandle
	factory MatchFactory
}

// matchManager is the process-wide registry. It mints matches through the factory (localFactory ships
// in-process today) and only ever handles them as MatchHandle — the process seam (Step 8, matchhandle.go).
var matchManager = &MatchManager{factory: localFactory{}}

// join routes a joining human to a match — an existing one with a free slot, else a fresh one — and
// admits them. m.reserved (manager-owned under mu) is the race-safe roster-size view; run() owns
// m.players. The first player of a fresh match runs admitFirst inline (which starts run()); a later
// player's admit is enqueued onto the already-running match loop, and its inbound handlers are routed
// to that mailbox from now on (syncStarted).
func (mgr *MatchManager) join(s *session) {
	mgr.mu.Lock()
	var h MatchHandle
	for _, cand := range mgr.matches {
		if cand.canAdmit() { // an existing match with a free slot that hasn't ended
			h = cand
			break
		}
	}
	fresh := h == nil
	if fresh {
		h = mgr.factory.create(s) // no room anywhere -> mint a new match (localFactory: in-process)
		mgr.matches = append(mgr.matches, h)
	}
	h.reserve()
	mgr.mu.Unlock()

	h.admit(s, fresh) // wire the player in (fresh starts run(); a later player enqueues onto its loop)

	// Register session in AntiCheat engine
	if antiCheat != nil && s.player.AccountID != 0 {
		antiCheat.RegisterSession(s.player.AccountID, "", s.player.Name, s.player.MatchID, s.remote.String())
	}
}

// register adds an already-built in-process match to the registry (the reconnect resume in
// handleHello mints its own solo *Match outside join()). It bypasses the factory because a mid-match
// resume is inherently in-process — the client is already connected to THIS process.
func (mgr *MatchManager) register(m *Match) {
	mgr.mu.Lock()
	mgr.matches = append(mgr.matches, m)
	m.reserved++
	mgr.mu.Unlock()
}

// reap removes a finished match from the registry — called from its run() goroutine on exit. It's a
// brief, once-per-match lock, so it doesn't contend with the hot single-owner path inside a match.
func (mgr *MatchManager) reap(m MatchHandle) {
	mgr.mu.Lock()
	defer mgr.mu.Unlock()
	kept := mgr.matches[:0]
	for _, cand := range mgr.matches {
		if cand != m {
			kept = append(kept, cand)
		}
	}
	mgr.matches = kept

	// Clean up player telemetry from Anti-Cheat
	if mm, ok := m.(*Match); ok && antiCheat != nil {
		for _, pl := range mm.players {
			if pl.player.AccountID != 0 {
				antiCheat.UnregisterSession(pl.player.AccountID)
			}
		}
	}
}

// takeover handles the scene-switch reconnect: after cmd 110 (BattleStart) the client loads the
// battle scene on a NEW UDP connection and re-posts cmd 440 with the SAME prepare_token. If that
// account already sits in a started, live match, this is the reconnect — we re-point the new
// connection at the EXISTING session (which holds all gameplay state) instead of minting a fresh
// match (which would respawn at the Waiting Island and restart the countdown). Returns true when
// the join was re-routed (handleJoinMatchPost then skips matchManager.join).
//
// The roster scan here reads m.players on the receive goroutine — tolerated the same way canAdmit
// reads m.started (match-start / player-join booleans are manager-guarded routing views); during a
// reconnect the roster is stable (nobody joins/leaves).
func (mgr *MatchManager) takeover(s *session) bool {
	mgr.mu.Lock()
	var old *session
	var m *Match
	for _, cand := range mgr.matches {
		mm, ok := cand.(*Match)
		if !ok || mm.ended || !mm.started {
			continue
		}
		if o := mm.sessionByAccount(s.player.AccountID); o != nil {
			m, old = mm, o
			break
		}
	}
	if m == nil {
		mgr.mu.Unlock()
		return false
	}
	// Re-key the sessions map NOW (receive goroutine, under sessionsMu): the new UDP addr must
	// dispatch to the existing session so the client's very next packet lands on live state.
	sessionsMu.Lock()
	delete(sessions, old.remote.String())
	sessions[s.remote.String()] = old
	sessionsMu.Unlock()
	mgr.mu.Unlock()

	// Stamp lastSeen immediately (atomic — safe from any goroutine): the scene-load silence already
	// ate most of the disconnect grace, and sweepDisconnects (match loop) must NOT reap this pawn
	// before reconnectTakeover adopts the new transport on the mailbox.
	old.lastSeen.Store(time.Now().UnixNano())

	log.Printf("[mm-udp] scene-switch reconnect: acc=%d ent=%#x re-routed on new conn %v (mid=%d, phase=%v)",
		old.player.AccountID, old.entityID, s.remote, old.player.MatchID, m.phase)
	// Adopt the new connection's transport + re-run the join handshake on the match loop (the sole
	// owner of the roster), serialized with the PRI/GRI stream.
	old.enqueue(func() { m.reconnectTakeover(old, s) })
	return true
}

// count returns the number of live matches (diagnostics / future reaping).
func (mgr *MatchManager) count() int {
	mgr.mu.Lock()
	defer mgr.mu.Unlock()
	return len(mgr.matches)
}
