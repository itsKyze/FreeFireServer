package main

import (
	"context"
	"database/sql"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"libmadoka/match-server/anticheat"
	_ "github.com/lib/pq"
)

func main() {
	cfg := anticheat.LoadConfig()
	log.Printf("[anticheat-service] starting Anti-Cheat Server (port: %d, db_configured: %v)",
		cfg.APIPort, cfg.DatabaseURL != "")

	var storage anticheat.Storage
	if cfg.DatabaseURL != "" {
		db, err := sql.Open("postgres", cfg.DatabaseURL)
		if err != nil {
			log.Fatalf("[anticheat-service] connect database err: %v", err)
		}
		defer db.Close()

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		if err := db.PingContext(ctx); err != nil {
			log.Printf("[anticheat-service] warning: database unreachable at startup: %v", err)
		}
		cancel()

		pgStorage := anticheat.NewPostgresStorage(db)
		ctxSchema, cancelSchema := context.WithTimeout(context.Background(), 15*time.Second)
		if err := pgStorage.EnsureSchema(ctxSchema); err != nil {
			log.Printf("[anticheat-service] ensure schema err: %v", err)
		}
		cancelSchema()
		storage = pgStorage
	}

	// Initialize Manager without local kick (standalone service operates over DB & Redis)
	manager := anticheat.NewManager(cfg, storage, nil, nil)

	// Initialize and start Admin API server
	api := anticheat.NewAPIServer(cfg, storage, manager)
	go func() {
		if err := api.Start(); err != nil {
			log.Printf("[anticheat-service] api server stopped: %v", err)
		}
	}()

	sig := make(chan os.Signal, 1)
	signal.Notify(sig, os.Interrupt, syscall.SIGTERM)
	<-sig
	log.Println("[anticheat-service] shutting down gracefully...")

	shutdownCtx, cancelShutdown := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancelShutdown()
	_ = api.Shutdown(shutdownCtx)
}
