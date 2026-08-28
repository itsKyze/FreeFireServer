package main

import (
	"context"
	"database/sql"
	"encoding/hex"
	"flag"
	"log"
	"net"
	"os"
	"os/signal"
	"sync"
	"syscall"
	"time"

	"libmadoka/match-server/anticheat"
	"libmadoka/match-server/bus"
	"libmadoka/match-server/bus/pb"
	"libmadoka/match-server/packet"
	_ "github.com/lib/pq"
)

// secretHex is the stub match secret — must match the matchmaker's SussNtf.secret
// (16-byte TEA key).
const secretHex = "00112233445566778899aabbccddeeff"

// Active sessions, keyed by remote UDP address. Package-level so the shutdown handler
// can kick every connected client. Guarded by sessionsMu.
var (
	sessions   = map[string]*session{}
	sessionsMu sync.Mutex
)

// eventBus is the process-wide Redis event bus, or nil when REDIS_URL is unset or
// unreachable — the match server then runs standalone (unchanged). Match end
// publishes the durable settlement events (match.result / match.ended) through it;
// see results.go.
var eventBus *bus.Bus

// antiCheat is the process-wide server-side Anti-Cheat engine.
var antiCheat *anticheat.Manager

func main() {
	addr := flag.String("addr", ":10100", "UDP listen address")
	flag.Parse()
	cfg = loadConfig()

	// Connect the event bus if configured. A missing/unreachable Redis is non-fatal:
	// the match server logs it and runs standalone (results just won't be settled).
	if cfg.redisURL != "" {
		if b, err := bus.New(cfg.redisURL, "match", cfg.nodeID); err != nil {
			log.Printf("[mm-udp] bus disabled (redis unreachable): %v", err)
		} else {
			eventBus = b
			log.Printf("[mm-udp] bus connected: node=%s", cfg.nodeID)
		}
	}

	// Initialize Anti-Cheat subsystem with PostgreSQL storage and bus callbacks
	acCfg := anticheat.LoadConfig()
	var acStorage anticheat.Storage
	if acCfg.DatabaseURL != "" {
		if db, err := sql.Open("postgres", acCfg.DatabaseURL); err == nil {
			ctxPing, cancelPing := context.WithTimeout(context.Background(), 5*time.Second)
			if errPing := db.PingContext(ctxPing); errPing == nil {
				pgStore := anticheat.NewPostgresStorage(db)
				ctxSchema, cancelSchema := context.WithTimeout(context.Background(), 10*time.Second)
				_ = pgStore.EnsureSchema(ctxSchema)
				cancelSchema()
				acStorage = pgStore
				log.Printf("[mm-udp] anticheat storage connected (postgres)")
			} else {
				log.Printf("[mm-udp] anticheat postgres ping failed: %v", errPing)
			}
			cancelPing()
		}
	}

	busRevokeFn := func(accountID uint64, reason string) {
		if eventBus != nil {
			eventBus.PublishPS("session.revoke", &pb.SessionRevoke{
				AccountId: int64(accountID),
				Reason:    reason,
			})
		}
	}

	kickCallback := func(accountID uint64, reason string) {
		kickByAccount(int64(accountID), reason)
	}

	antiCheat = anticheat.NewManager(acCfg, acStorage, kickCallback, busRevokeFn)
	log.Printf("[mm-udp] anticheat engine initialized (enabled=%v, ban=%v, kick=%v)",
		acCfg.Enabled, acCfg.BanEnabled, acCfg.KickEnabled)

	// Advertise this instance in the fleet registry so the matchmaker can allocate
	// matches to it. MATCH_ADVERTISE = the PUBLIC host:port the client dials for THIS
	// instance; without it the matchmaker falls back to its static configured address.
	if eventBus != nil && cfg.advertiseAddr != "" {
		go fleetHeartbeat(cfg.advertiseAddr)
		log.Printf("[mm-udp] fleet register: advertise=%s", cfg.advertiseAddr)
	}

	key, err := hex.DecodeString(secretHex)
	if err != nil {
		log.Fatalf("bad secret: %v", err)
	}
	// Open one receive socket per core with SO_REUSEPORT (Linux) so the kernel spreads inbound datagrams
	// across cores — without it a single receive goroutine is the bottleneck under a multi-source flood.
	// Off Linux this is a single plain socket (unchanged behaviour). See reuseport.go.
	conns, err := listenUDPMulti(*addr, reusePortSockets())
	if err != nil {
		log.Fatalf("listen: %v", err)
	}
	for _, c := range conns {
		defer c.Close()
	}
	log.Printf("[mm-udp] match server listening on %s (udp) — %d receive socket(s), SO_REUSEPORT=%v",
		conns[0].LocalAddr(), len(conns), reusePortSupported)

	// On shutdown, kick every client so they drop to the lobby instead of reconnecting
	// into a dead/stale match. Triggered by a signal (Ctrl+C / SIGTERM) or, for the
	// dev loop where a background process can't easily be signalled on Windows, by a
	// stop-file (MATCH_STOP_FILE).
	sig := make(chan os.Signal, 1)
	signal.Notify(sig, os.Interrupt, syscall.SIGTERM)
	go func() { <-sig; kickAllAndExit("signal") }()
	if p := os.Getenv("MATCH_STOP_FILE"); p != "" {
		go watchStopFile(p)
	}

	log.Printf(`
========================================================
[BUILD-FINGERPRINT]
version=1.70.1-fixed-v2
build_time=%s
reseed_enabled=false
ack_bits_enabled=true
safezone_fix=true
rudp_logging=detailed
========================================================`, time.Now().Format("2006-01-02 15:04:05"))

	go guardMaintenance() // aggregate the dropped-packet log + prune the DoS-guard source table
	startAdminKick()      // subscribe to session.revoke so admin/ban kicks eject a mid-match player

	// One receive loop per socket. With SO_REUSEPORT the kernel load-balances datagrams across them, so a
	// flood is processed on many cores at once. serve()'s shared state (the sessions map, the DoS guard)
	// is already mutex/atomic-guarded, so running several in parallel is safe.
	var wg sync.WaitGroup
	for _, c := range conns {
		wg.Add(1)
		go func(c *net.UDPConn) { defer wg.Done(); serve(c, key) }(c)
	}
	wg.Wait()
}

// serve is the receive loop: decode each datagram, look up (or create) its session,
// and dispatch it.
func serve(conn *net.UDPConn, key []byte) {
	if err := conn.SetReadBuffer(1 << 20); err != nil { // 1 MiB kernel recv buffer to ride out bursts (best-effort)
		log.Printf("[mm-udp] SetReadBuffer: %v", err)
	}
	buf := make([]byte, 8192)
	for {
		n, remote, err := conn.ReadFromUDP(buf)
		if err != nil {
			log.Printf("[mm-udp] read err: %v", err)
			continue
		}

		// STAGE 1: Raw UDP Datagram Reception
		hexLen := n
		if hexLen > 64 {
			hexLen = 64
		}
		rawHex := hex.EncodeToString(buf[:hexLen])

		// STAGE 2: RUDP Header & DoS Guard Validation
		ip := remote.IP.String()
		badHeader := n < 8 || buf[0] != packet.MsgKey
		if !allowSource(ip, badHeader) || badHeader {
			droppedPackets.Add(1)
			log.Printf("[mm-udp] UDP_PARSE_ERROR stage=HEADER remote=%v bytes=%d err=\"bad msg_key (0x%02x, expected 0x6c) or short packet (<8b)\" raw_hex=%s",
				remote, n, buf[0], rawHex)
			continue
		}

		// STAGE 3: Packet Decoding (TEA Decrypt + CRC7 Check)
		p, err := packet.Decode(append([]byte(nil), buf[:n]...), key)
		if err != nil {
			allowSource(ip, true) // valid header but undecodable (bad CRC etc.) — penalize the source too
			droppedPackets.Add(1)
			log.Printf("[mm-udp] UDP_PARSE_ERROR stage=DECODE remote=%v bytes=%d err=%q raw_hex=%s",
				remote, n, err.Error(), rawHex)
			continue
		}

		raddr := remote.String()
		sessionsMu.Lock()
		s := sessions[raddr]
		isNewSession := false
		if s == nil {
			s = &session{conn: conn, remote: remote, key: key, out: newWriter(conn, remote, key)}
			sessions[raddr] = s
			isNewSession = true
		}
		sessionsMu.Unlock()

		if isNewSession {
			log.Printf("[mm-udp] PLAYER_UDP_FIRST_PACKET remote=%v cmd=%d bytes=%d", remote, p.Cmd, n)
		}

		s.dispatch(p)
	}
}

// kickAllAndExit sends every connected client a SendKick (so=3) packet and exits, so a
// server restart drops clients to the lobby rather than leaving them reconnecting into
// a stale match (which breaks HP/kill state).
func kickAllAndExit(reason string) {
	sessionsMu.Lock()
	n := 0
	for _, s := range sessions {
		s.kick()
		n++
	}
	sessionsMu.Unlock()
	log.Printf("[mm-udp] shutdown (%s): kicked %d client(s) via SendKick (so=3)", reason, n)
	time.Sleep(150 * time.Millisecond) // let the UDP kicks flush before the process dies
	os.Exit(0)
}

// watchStopFile polls for a dev stop-file; when it appears it kicks all clients and
// exits (then the file is consumed). Lets the dev loop trigger a graceful, kicking
// shutdown of a backgrounded server that can't be signalled directly on Windows.
func watchStopFile(path string) {
	for {
		if _, err := os.Stat(path); err == nil {
			os.Remove(path)
			kickAllAndExit("stop-file " + path)
		}
		time.Sleep(200 * time.Millisecond)
	}
}

// dispatch acks a reliable packet immediately (stateless + prompt, so the client doesn't resend),
// then routes it. Once the match loop is running, the handler is ENQUEUED so it executes on run()'s
// goroutine — the single owner of match state (Step 3b); the ping echo and the pre-match join/hello
// handlers run inline on the receive goroutine. Panic recovery wraps the inline work here; the
// enqueued handler carries its own (see enqueue), so one bad packet can't kill the server or the
// match loop.
func (s *session) dispatch(p *packet.Packet) {
	defer func() {
		if r := recover(); r != nil {
			log.Printf("[mm-udp] dispatch panic: %v", r)
		}
	}()
	s.lastSeen.Store(time.Now().UnixNano()) // heard from the client — feeds the disconnect sweep (sweepDisconnects)
	if p.Cmd == packet.CmdAck { // the client ACKing one of OUR reliable sends -> stop retransmitting it
		log.Printf("[ACK RAW] client=%v payload=%x", s.remote, p.Payload)
		if seq, ackBits, ok := parseAck(p.Payload); ok {
			s.out.onAck(seq, ackBits)
		}
		return
	}
	if packet.IsReliable(p.Cmd, p.SendOption) {
		s.ack(p.SeqID)
	}
	if p.Cmd == packet.CmdPing { // stateless echo — keep it prompt, don't inflate the client's ping
		s.handlePing(p)
		return
	}
	if s.syncStarted { // the match loop owns the state — process the handler on its goroutine
		s.enqueue(func() { s.route(p) })
		return
	}
	s.route(p) // pre-match (join/hello): run inline, run() isn't up yet
}

// enqueue hands a handler to the match loop (run()) so it mutates match state on the single owning
// goroutine. The handler runs with its own panic recovery. If the mailbox is somehow full (run()
// wedged), it drops + logs rather than blocking the receive loop — which is shared by every client.
func (s *session) enqueue(fn func()) {
	wrapped := func() {
		defer func() {
			if r := recover(); r != nil {
				log.Printf("[mm-udp] handler panic: %v", r)
			}
		}()
		fn()
	}
	select {
	case s.match.mailbox <- wrapped:
	default:
		log.Printf("[mm-udp] mailbox full — dropped a handler for %v", s.remote)
	}
}
