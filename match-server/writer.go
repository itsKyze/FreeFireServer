package main

import (
	"encoding/binary"
	"fmt"
	"log"
	"net"
	"strings"
	"time"

	"libmadoka/match-server/packet"
)

// RUDP retransmission tuning. A reliable (so=2) send is buffered until the client ACKs
// its seq; if the ACK doesn't arrive within rudpRTO it is resent (same bytes / seq, so the
// client de-dupes by seq), up to rudpMaxRetries. The client ACKs each reliable packet
// individually (cmd 2, payload [seq u16][ackBits u32]) — the server used to IGNORE those,
// so a dropped death/inventory/teleport was lost forever.
const (
	rudpRTO        = 250 * time.Millisecond
	rudpTick       = 50 * time.Millisecond
	rudpMaxRetries = 8
)

type ackMessage struct {
	seq     uint16
	ackBits uint32
}

// Writer is one connection's outbound path. A single goroutine (run) owns the seq/order
// counters, the retransmit buffer, and every WriteToUDP for this remote, so senders never
// take a lock — they just enqueue. Framing in one place is also the fan-out primitive the
// multiplayer broadcast is built on: a match hands the same pre-framed VAR bytes to every
// player's Writer.
type Writer struct {
	conn *net.UDPConn
	addr *net.UDPAddr
	key  []byte
	ch   chan outItem
	acks chan ackMessage // client ACKs (seq + ackBits) routed here from the receive loop; drained by run()
	done chan struct{}    // closed by stop(): run() exits, abandoning the (dead) transport

	// Owned SOLELY by run(): the reliable sequence counter (shared by hello + reliable data),
	// the send_option=2 data order counter, and the un-ACKed reliable-send buffer. No mutex —
	// run() is the only mutator.
	seq         uint16
	order       uint16
	pending     map[uint16]*pendingPkt
	lastTxTime  time.Time
	lastTxCmd   uint16
	lastTxSeq   uint16
	lastTxOrder uint16
}

// pendingPkt is an un-ACKed reliable send held for retransmit: the fully-framed wire bytes
// (resent verbatim, keeping the same seq so the client de-dupes), the next resend deadline,
// and how many times it has been resent.
type pendingPkt struct {
	seq         uint16
	cmd         uint16
	order       uint16
	label       string
	payloadLen  int
	firstSent   time.Time
	wire        []byte
	deadline    time.Time
	retries     int
	lastAckBits uint32
}

// outItem is one queued send: either a pre-encoded packet emitted verbatim (raw — e.g. an ack)
// or a logical packet the Writer frames with this connection's next seq/order.
type outItem struct {
	pkt   *packet.Packet
	raw   []byte
	label string
}

// newWriter starts a Writer and its run() goroutine for the given remote.
func newWriter(conn *net.UDPConn, addr *net.UDPAddr, key []byte) *Writer {
	w := &Writer{
		conn:    conn,
		addr:    addr,
		key:     key,
		ch:      make(chan outItem, 512),
		acks:    make(chan ackMessage, 1024),
		done:    make(chan struct{}),
		pending: map[uint16]*pendingPkt{},
	}
	go w.run()
	return w
}

// run is the sole owner of seq/order, the socket, and the retransmit buffer for this remote.
// It frames + sends each queued item (FIFO), removes ACKed packets from the buffer, and resends
// un-ACKed reliable packets whose RTO elapsed — all on one goroutine, so no lock is needed.
func (w *Writer) run() {
	t := time.NewTicker(rudpTick)
	defer t.Stop()
	for {
		select {
		case <-w.done: // transport abandoned (scene-switch reconnect): exit and drop pending
			return
		case it, ok := <-w.ch:
			if !ok {
				return
			}
			w.emit(it)
		case ack := <-w.acks:
			pendingBefore := len(w.pending)
			log.Printf("[ACK_RECEIVED] client=%v seq=%d ackBits=0x%08x pending_before=%d", w.addr, ack.seq, ack.ackBits, pendingBefore)

			if p, ok := w.pending[ack.seq]; ok {
				delete(w.pending, ack.seq)
				log.Printf("[ACK_MATCH] client=%v acked seq=%d (cmd=%d order=%d label=%q)", w.addr, ack.seq, p.cmd, p.order, p.label)
			} else {
				delete(w.pending, ack.seq)
			}
			if ack.ackBits != 0 {
				for i := 0; i < 32; i++ {
					if (ack.ackBits & (1 << i)) != 0 {
						pastSeq := ack.seq - uint16(i+1)
						if p, ok := w.pending[pastSeq]; ok {
							delete(w.pending, pastSeq)
							log.Printf("[ACK_BIT] client=%v base_seq=%d bit=%d acked_seq=%d (cmd=%d label=%q)", w.addr, ack.seq, i, pastSeq, p.cmd, p.label)
						} else {
							delete(w.pending, pastSeq)
						}
					}
				}
			}
			log.Printf("[ACK_PROCESSED] client=%v pending_after=%d", w.addr, len(w.pending))
		case now := <-t.C:
			w.retransmit(now)
		}
	}
}

// emit frames + sends one queued item, stamping seq/order for reliable packets and buffering
// ordered reliable data (so=2) for retransmit until the client ACKs its seq.
func (w *Writer) emit(it outItem) {
	if it.pkt == nil { // pre-encoded (ack): emit verbatim
		if it.raw != nil {
			if _, err := w.conn.WriteToUDP(it.raw, w.addr); err != nil {
				log.Printf("[mm-udp] write err: %v", err)
			}
		}
		return
	}
	if packet.IsReliable(it.pkt.Cmd, it.pkt.SendOption) { // hello (so=1) + reliable data (so=2)
		it.pkt.SeqID = w.seq
		w.seq++
		if it.pkt.SendOption == packet.SendReliable { // only ordered data carries an order id
			it.pkt.OrderID = w.order
			w.order++
		}
	}
	w.lastTxTime = time.Now()
	w.lastTxCmd = it.pkt.Cmd
	w.lastTxSeq = it.pkt.SeqID
	w.lastTxOrder = it.pkt.OrderID

	wire, err := it.pkt.Encode(w.key)
	if err != nil {
		log.Printf("[mm-udp] encode cmd=%d err: %v", it.pkt.Cmd, err)
		return
	}
	if _, err := w.conn.WriteToUDP(wire, w.addr); err != nil {
		log.Printf("[mm-udp] write err: %v", err)
	}
	// Buffer ordered reliable data (so=2) for retransmit. HELLO (so=1) is a one-shot handshake;
	// VAR/unreliable carry no seq, so they aren't retransmittable.
	if it.pkt.SendOption == packet.SendReliable {
		w.pending[it.pkt.SeqID] = &pendingPkt{
			seq:        it.pkt.SeqID,
			cmd:        it.pkt.Cmd,
			order:      it.pkt.OrderID,
			label:      it.label,
			payloadLen: len(it.pkt.Payload),
			firstSent:  time.Now(),
			wire:       wire,
			deadline:   time.Now().Add(rudpRTO),
		}
	}
	if it.label != "" {
		log.Printf("[mm-udp] -> %s (seq=%d order=%d %dB) %v", it.label, it.pkt.SeqID, it.pkt.OrderID, len(it.pkt.Payload), w.addr)
	}
}

// retransmit resends every buffered reliable packet whose RTO has elapsed (same bytes/seq),
// dropping any that exhausts rudpMaxRetries (the client is gone or will reconnect).
func (w *Writer) retransmit(now time.Time) {
	for seq, p := range w.pending {
		if now.Before(p.deadline) {
			continue
		}
		if p.retries >= rudpMaxRetries {
			delete(w.pending, seq)
			log.Printf(`
========================================================
RETRANSMIT_GIVEUP
client=%v
seq=%d
order=%d
cmd=%d
label=%q
payload_len=%d
first_sent=%s
retries=%d
ack_received=false
ack_bits_received=0x%08x
========================================================`, w.addr, p.seq, p.order, p.cmd, p.label, p.payloadLen, p.firstSent.Format("15:04:05.000"), p.retries, p.lastAckBits)
			continue
		}
		if _, err := w.conn.WriteToUDP(p.wire, w.addr); err != nil {
			log.Printf("[mm-udp] retransmit err: %v", err)
		}
		p.retries++
		p.deadline = now.Add(rudpRTO)
	}
}

// onAck routes a client ACK (of one of our reliable seqs + ackBits) to run().
func (w *Writer) onAck(seq uint16, ackBits uint32) {
	w.acks <- ackMessage{seq: seq, ackBits: ackBits}
}

// stop abandons this Writer's transport (used when a client's match connection is taken over by a
// NEW UDP session after the scene-switch reconnect): run() exits and any pending retransmits to the
// old address are dropped. Idempotent.
func (w *Writer) stop() {
	select {
	case <-w.done:
	default:
		close(w.done)
	}
}

// dumpPending returns a diagnostic summary of all currently un-ACKed reliable packets.
func (w *Writer) dumpPending() string {
	if len(w.pending) == 0 {
		return "none"
	}
	var res []string
	for seq, p := range w.pending {
		res = append(res, fmt.Sprintf("seq=%d(cmd=%d,order=%d,%q,tries=%d)", seq, p.cmd, p.order, p.label, p.retries))
	}
	return strings.Join(res, "; ")
}

// send queues a logical packet; run() assigns its seq/order (if reliable), frames, and sends it,
// logging `label` with the assigned seq/order when non-empty.
func (w *Writer) send(p *packet.Packet, label string) {
	if w == nil || w.ch == nil {
		return
	}
	if p.Cmd == packet.CmdObserverJoin { // cmd 230
		log.Printf("[REPLAY-BLOCK] cmd=%d client=%v reason=\"live gameplay client\"", p.Cmd, w.addr)
		return
	}
	w.ch <- outItem{pkt: p, label: label}
}

// sendRaw queues a pre-encoded packet (e.g. an ack) to emit verbatim.
func (w *Writer) sendRaw(raw []byte) {
	if w == nil || w.ch == nil {
		return
	}
	w.ch <- outItem{raw: raw}
}

// frameVar encodes an unreliable VAR packet (send_option=4, plaintext, no seq/order) ONCE.
// VAR framing carries no per-connection state, so the resulting bytes are identical for every
// recipient — this is what lets a match encode a PRI/GRI tick once and fan the SAME slice to all
// players (the key is unused for a plaintext VAR, but Encode takes it). Returns nil on error.
func frameVar(cmd uint16, payload, key []byte) []byte {
	wire, err := (&packet.Packet{SendOption: packet.SendVar, Cmd: cmd, Flags: 0, Payload: payload}).Encode(key)
	if err != nil {
		log.Printf("[mm-udp] frameVar cmd=%d err: %v", cmd, err)
		return nil
	}
	return wire
}

// broadcast enqueues the SAME pre-framed bytes to every recipient Writer (verbatim). Used for the
// VAR replication streams (900/901/1000) whose bytes are identical for all players.
func broadcast(wire []byte, outs []*Writer) {
	if wire == nil {
		return
	}
	for _, out := range outs {
		out.sendRaw(wire)
	}
}

// parseAck extracts the ACKed reliable seq and the 32-bit ackBits bitmask from a client cmd-2 ACK payload.
func parseAck(payload []byte) (seq uint16, ackBits uint32, ok bool) {
	if len(payload) < 2 {
		return 0, 0, false
	}
	seq = binary.LittleEndian.Uint16(payload[0:])
	if len(payload) >= 6 {
		ackBits = binary.LittleEndian.Uint32(payload[2:])
	}
	return seq, ackBits, true
}
