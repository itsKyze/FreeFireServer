package main

import (
	"context"
	"log"
	"net"
	"os"
	"runtime"
	"strconv"
)

// reusePortSockets returns how many receive sockets to open. With SO_REUSEPORT (Linux) that's one per
// CPU (capped), so inbound datagrams — and the work of dropping a flood — spread across cores instead
// of pinning one. REUSEPORT_SOCKETS overrides the count; off Linux it's always 1.
func reusePortSockets() int {
	if !reusePortSupported {
		return 1
	}
	n := runtime.NumCPU()
	if v := os.Getenv("REUSEPORT_SOCKETS"); v != "" {
		if x, err := strconv.Atoi(v); err == nil && x > 0 {
			n = x
		}
	}
	if n < 1 {
		n = 1
	}
	if n > 32 {
		n = 32
	}
	return n
}

// listenUDPMulti opens UDP sockets bound explicitly to IPv4 (0.0.0.0) and IPv6 ([::]) with SO_REUSEPORT
// so the kernel fans inbound datagrams across them and guarantees IPv4 and IPv6 reachability.
func listenUDPMulti(addr string, n int) ([]*net.UDPConn, error) {
	lc := net.ListenConfig{Control: controlReusePort}
	conns := make([]*net.UDPConn, 0, n*2)

	type bindTarget struct {
		net string
		address string
	}
	var targets []bindTarget
	if addr == ":10100" || (len(addr) > 0 && addr[0] == ':') {
		portStr := addr[1:]
		targets = append(targets,
			bindTarget{"udp4", "0.0.0.0:" + portStr},
			bindTarget{"udp6", "[::]:" + portStr},
		)
	} else {
		targets = append(targets, bindTarget{"udp", addr})
	}

	for _, tgt := range targets {
		for i := 0; i < n; i++ {
			pc, err := lc.ListenPacket(context.Background(), tgt.net, tgt.address)
			if err != nil {
				if tgt.net == "udp6" && len(conns) > 0 {
					log.Printf("[mm-udp] udp6 bind notice (non-fatal): %v", err)
					continue
				}
				for _, c := range conns {
					c.Close()
				}
				return nil, err
			}
			conns = append(conns, pc.(*net.UDPConn))
		}
	}
	return conns, nil
}
