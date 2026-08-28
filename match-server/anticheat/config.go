package anticheat

import (
	"os"
	"strconv"
	"time"
)

// Config defines the complete configuration for the server-side Anti-Cheat system.
type Config struct {
	Enabled bool

	// Detector Toggles
	MovementEnabled bool
	CombatEnabled   bool
	AimEnabled      bool
	FireRateEnabled bool
	PacketEnabled   bool
	WallhackEnabled bool

	// Risk Engine Thresholds (0 - 100)
	ScoreMonitor  float64
	ScoreHigh     float64
	ScoreCritical float64
	ScoreBan      float64
	MinConfidence float64 // Minimum confidence required for Permanent Ban (e.g. 0.85)

	// Ban & Action Toggles
	BanEnabled  bool
	KickEnabled bool

	// Telemetry & Buffer Settings
	TelemetryWindowSeconds int           // Seconds of telemetry retained per player in ring buffer
	MaxTelemetrySamples    int           // Maximum entries per ring buffer
	EvidenceRetentionDays  int           // Retention period in database

	// Rate Limiter
	MaxPacketsPerSec int
	MaxBytesPerSec   int

	// Discord Integration
	DiscordEnabled    bool
	DiscordWebhookURL string
	DiscordTimeout    time.Duration

	// Database & Storage
	DatabaseURL string
	RedisURL    string
	NodeID      string

	// Admin API
	APIPort       int
	AdminAPIToken string
}

// LoadConfig reads the configuration from environment variables with safe production defaults.
func LoadConfig() *Config {
	return &Config{
		Enabled:                getEnvAsBool("ANTICHEAT_ENABLED", true),
		MovementEnabled:        getEnvAsBool("ANTICHEAT_MOVEMENT_ENABLED", true),
		CombatEnabled:          getEnvAsBool("ANTICHEAT_COMBAT_ENABLED", true),
		AimEnabled:             getEnvAsBool("ANTICHEAT_AIM_ENABLED", true),
		FireRateEnabled:        getEnvAsBool("ANTICHEAT_FIRERATE_ENABLED", true),
		PacketEnabled:          getEnvAsBool("ANTICHEAT_PACKET_ENABLED", true),
		WallhackEnabled:        getEnvAsBool("ANTICHEAT_WALLHACK_ENABLED", true),
		ScoreMonitor:           getEnvAsFloat("ANTICHEAT_SCORE_MONITOR", 20.0),
		ScoreHigh:              getEnvAsFloat("ANTICHEAT_SCORE_HIGH", 40.0),
		ScoreCritical:          getEnvAsFloat("ANTICHEAT_SCORE_CRITICAL", 60.0),
		ScoreBan:               getEnvAsFloat("ANTICHEAT_SCORE_BAN", 80.0),
		MinConfidence:          getEnvAsFloat("ANTICHEAT_BAN_CONFIDENCE", 0.85),
		BanEnabled:             getEnvAsBool("ANTICHEAT_BAN_ENABLED", false),
		KickEnabled:            getEnvAsBool("ANTICHEAT_KICK_ENABLED", false),
		TelemetryWindowSeconds: getEnvAsInt("ANTICHEAT_TELEMETRY_SECONDS", 30),
		MaxTelemetrySamples:    getEnvAsInt("ANTICHEAT_MAX_TELEMETRY_SAMPLES", 1200), // ~40Hz * 30s
		EvidenceRetentionDays:  getEnvAsInt("ANTICHEAT_EVIDENCE_RETENTION_DAYS", 30),
		MaxPacketsPerSec:       getEnvAsInt("ANTICHEAT_MAX_PACKETS_PER_SEC", 120),
		MaxBytesPerSec:         getEnvAsInt("ANTICHEAT_MAX_BYTES_PER_SEC", 65536),
		DiscordEnabled:         getEnvAsBool("ANTICHEAT_DISCORD_ENABLED", true),
		DiscordWebhookURL:      os.Getenv("ANTICHEAT_DISCORD_WEBHOOK_URL"),
		DiscordTimeout:         time.Duration(getEnvAsInt("ANTICHEAT_DISCORD_TIMEOUT_MS", 4000)) * time.Millisecond,
		DatabaseURL:            getEnv("DATABASE_URL", os.Getenv("DB_URL")),
		RedisURL:               os.Getenv("REDIS_URL"),
		NodeID:                 getEnv("NODE_ID", "match-anticheat"),
		APIPort:                getEnvAsInt("ANTICHEAT_API_PORT", 8089),
		AdminAPIToken:          os.Getenv("ANTICHEAT_ADMIN_TOKEN"),
	}
}

func getEnv(key, def string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return def
}

func getEnvAsBool(key string, def bool) bool {
	val := os.Getenv(key)
	if val == "" {
		return def
	}
	b, err := strconv.ParseBool(val)
	if err != nil {
		return def
	}
	return b
}

func getEnvAsInt(key string, def int) int {
	val := os.Getenv(key)
	if val == "" {
		return def
	}
	i, err := strconv.Atoi(val)
	if err != nil {
		return def
	}
	return i
}

func getEnvAsFloat(key string, def float64) float64 {
	val := os.Getenv(key)
	if val == "" {
		return def
	}
	f, err := strconv.ParseFloat(val, 64)
	if err != nil {
		return def
	}
	return f
}
