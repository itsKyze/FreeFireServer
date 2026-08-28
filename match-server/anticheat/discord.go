package anticheat

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"time"
)

// DiscordReporter handles asynchronous dispatching of Anti-Cheat alert embeds to a Discord webhook.
type DiscordReporter struct {
	webhookURL string
	client     *http.Client
	queue      chan discordPayload
	enabled    bool
}

type discordPayload struct {
	Username  string         `json:"username,omitempty"`
	AvatarURL string         `json:"avatar_url,omitempty"`
	Embeds    []discordEmbed `json:"embeds"`
}

type discordEmbed struct {
	Title       string         `json:"title"`
	Description string         `json:"description"`
	Color       int            `json:"color"`
	Fields      []discordField `json:"fields"`
	Footer      *discordFooter `json:"footer,omitempty"`
	Timestamp   string         `json:"timestamp"`
}

type discordField struct {
	Name   string `json:"name"`
	Value  string `json:"value"`
	Inline bool   `json:"inline,omitempty"`
}

type discordFooter struct {
	Text string `json:"text"`
}

// NewDiscordReporter creates a DiscordReporter with an async worker queue.
func NewDiscordReporter(cfg *Config) *DiscordReporter {
	enabled := cfg.DiscordEnabled && cfg.DiscordWebhookURL != ""
	dr := &DiscordReporter{
		webhookURL: cfg.DiscordWebhookURL,
		client: &http.Client{
			Timeout: cfg.DiscordTimeout,
		},
		queue:   make(chan discordPayload, 100),
		enabled: enabled,
	}

	if enabled {
		go dr.worker()
	}
	return dr
}

func (dr *DiscordReporter) worker() {
	for payload := range dr.queue {
		dr.sendHTTP(payload)
	}
}

func (dr *DiscordReporter) sendHTTP(payload discordPayload) {
	if dr.webhookURL == "" {
		return
	}

	data, err := json.Marshal(payload)
	if err != nil {
		log.Printf("[anticheat-discord] marshal payload err: %v", err)
		return
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(ctx, "POST", dr.webhookURL, bytes.NewBuffer(data))
	if err != nil {
		log.Printf("[anticheat-discord] create request err: %v", err)
		return
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := dr.client.Do(req)
	if err != nil {
		log.Printf("[anticheat-discord] send alert failed (non-fatal): %v", err)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		log.Printf("[anticheat-discord] webhook returned status %d", resp.StatusCode)
	}
}

// SendDetectionAlert queues a rich embed for a confirmed detection or action.
func (dr *DiscordReporter) SendDetectionAlert(ev *Evidence, action ActionType) {
	if !dr.enabled {
		return
	}

	color := 0xFFA500 // Orange for Warning
	title := "⚠️ ANTI-CHEAT DETECTION"
	if action == ActionPermanentBan {
		color = 0xFF0000 // Red for Permanent Ban
		title = "🚨 ANTI-CHEAT PERMANENT BAN"
	} else if action == ActionKick {
		color = 0xFF4500 // OrangeRed for Kick
		title = "⚡ ANTI-CHEAT PLAYER KICK"
	}

	fields := []discordField{
		{Name: "👤 Player / Account", Value: fmt.Sprintf("**%s** (ID: `%d`)", ev.PlayerName, ev.AccountID), Inline: true},
		{Name: "🎮 Match / Session", Value: fmt.Sprintf("Match: `%d`\nSession: `%s`", ev.MatchID, ev.SessionID), Inline: true},
		{Name: "🛡️ Action Taken", Value: fmt.Sprintf("**`%s`**", action), Inline: true},
		{Name: "🔍 Cheat Category", Value: fmt.Sprintf("`%s`", ev.CheatType), Inline: true},
		{Name: "📊 Score & Confidence", Value: fmt.Sprintf("Score: **%.1f / 100**\nConfidence: **%.1f%%**", ev.Score, ev.Confidence*100), Inline: true},
		{Name: "📍 Coordinates", Value: fmt.Sprintf("X: `%.1f` Y: `%.1f` Z: `%.1f`", ev.Position.X, ev.Position.Y, ev.Position.Z), Inline: true},
		{Name: "📝 Violation Reason", Value: ev.Reason, Inline: false},
		{Name: "🔒 Forensic Hash (SHA-256)", Value: fmt.Sprintf("`%s`", ev.SHA256Hash), Inline: false},
	}

	// Add top signals summary
	if len(ev.Signals) > 0 {
		sigSummary := ""
		for i, s := range ev.Signals {
			if i >= 3 {
				sigSummary += fmt.Sprintf("• *...and %d more signals*\n", len(ev.Signals)-3)
				break
			}
			sigSummary += fmt.Sprintf("• `[%s]` Score: %.1f, Conf: %.1f%% - %s\n", s.Type, s.Score, s.Confidence*100, s.Reason)
		}
		fields = append(fields, discordField{Name: "⚡ Detection Signals", Value: sigSummary, Inline: false})
	}

	embed := discordEmbed{
		Title:       title,
		Description: fmt.Sprintf("Server-side anti-cheat enforcement triggered for player **%s**.", ev.PlayerName),
		Color:       color,
		Fields:      fields,
		Footer: &discordFooter{
			Text: "PROJECT EUXISS • Dedicated Server Anti-Cheat Engine",
		},
		Timestamp: ev.Timestamp.Format(time.RFC3339),
	}

	payload := discordPayload{
		Username: "Anti-Cheat Warden",
		Embeds:   []discordEmbed{embed},
	}

	select {
	case dr.queue <- payload:
	default:
		log.Println("[anticheat-discord] webhook queue full — alert dropped")
	}
}
