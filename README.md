# KYZE — FreeFireServer (1.70.x)

A full-stack Free Fire `1.70.x` private server emulator built with **Node.js**, **Go (UDP match server)**, **PostgreSQL**, **Redis**, **MongoDB (fallback)**, **Traefik**, and **Nginx CDN**, orchestrated via Docker Compose.

---

## Architecture Overview

The stack runs **16 containerized services** behind Traefik:

| Layer | Services | Tech | Purpose |
| :--- | :--- | :--- | :--- |
| **Edge & CDN** | `traefik`, `cdn` | Traefik v3.6, Nginx Alpine | Host-based HTTP routing, raw TCP passthrough, and local/Garena-proxied asset CDN |
| **Game Services** | `live`, `login`, `main`, `gateway`, `chat`, `matchmaker`, `settlement`, `admin` | Node.js 24 | Lobby, accounts, inventory, shop, clans, custom rooms, chat, matchmaking, and admin panel |
| **Match Engine** | `match` | Go 1.25 (UDP) | Real-time UDP battle simulation (`10100/UDP`), TEA encryption, and anti-cheat |
| **Auth & Web** | `auth-connect`, `auth-login` | Node.js 20 | `fbconnect`-compatible OAuth (`connect-server`), Discord OAuth, Access Keys, and web portals |
| **Data Stores** | `postgres`, `redis`, `mongo` | Postgres 16, Redis 7, Mongo 4.4 | Persistent accounts/auth (`auth` schema), presence/pub-sub bus, and fallback storage |

---

## Project Structure

- `src/` — Main Node.js game server (`servers/`, `handlers/`, `tcp/`, `db/`, `bus/`, `admin-panel/`, `routes/`, `middleware/`).
- `match-server/` — Go UDP match server (`cmd/`, `crypto/`, `packet/`, `message/`, `anticheat/`, `token/`, `weapondata/`).
- `auth/` — Authentication monorepo (`shared/`, `login-server/`, `connect-server/`, `frontend/`, `scripts/`).
- `protocol/` & `proto/` — Protobuf definitions and generated codec bindings.
- `migrations/` — PostgreSQL schema migrations.
- `config/` — Server configuration (`default.js`) and game catalogs (`items.json`, `shop.json`, `new_vault_items.json`).
- `cdn/` — Static branding (`assets/branding/`), web screenshots (`assets/web/`), hot updates (`live/`), and client downloads (`downloads/`).
- `docker/` — Dockerfiles (`node.Dockerfile`, `auth.Dockerfile`, `match.Dockerfile`) and `cdn.nginx.conf`.
- `scripts/` — Smoke tests, data utilities, and `cloudflare-ddns.ps1` for dynamic IP updates.
- `docs/` — Architecture notes (`FF22_AUTH_FLOW.md`, `custom-room-design.md`, `deploy.md`).

---

## Domains & Ports

### HTTP Services (Cloudflare Proxied — SSL/TLS: `Flexible`, Traefik Port `80/TCP`)
- `hub.zyron.site` — Landing portal
- `download.zyron.site` — Client download page
- `auth.zyron.site` / `m.zyron.site` — Sign in, registration, access keys, and Discord OAuth (`/oauth/discord/callback`)
- `connect.zyron.site` — In-game `fbconnect` endpoint (`auth-connect`)
- `live.zyron.site`, `login.zyron.site`, `main.zyron.site` — Game HTTP APIs
- `admin.zyron.site` — Server Admin Control Panel (`src/admin-panel/`)
- `cdn.zyron.site` — Game asset & hot-update CDN (`cdn/`)

### Direct Game Traffic (Cloudflare `DNS only` — Grey Cloud)
| Domain | Port | Protocol | Service |
| :--- | :--- | :--- | :--- |
| `connectnow.zyron.site` | `10300` | TCP | TCP Lobby Gateway |
| `chat.zyron.site` | `10200` | TCP | In-Game Chat |
| `testconnectnow.zyron.site` | `10100` | UDP | Go Match Server |

---

## Quick Start (Docker Compose)

1. **Configure Environment Files:**
   - Copy `.env.example` to `.env` (used by Docker Compose).
   - Copy `auth/.env.example` to `auth/.env` (used when running `auth/` scripts directly).
   - Fill in `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, database credentials, and JWT/session secrets.
   - Add Discord OAuth Redirect URIs in Discord Developer Portal:
     - `https://m.zyron.site/oauth/discord/callback`
     - `https://auth.zyron.site/oauth/discord/callback`
     - `https://connect.zyron.site/oauth`

2. **Build & Start All Containers:**
   ```bash
   docker compose up -d --build
   ```

3. **Verify Running Services:**
   ```bash
   docker compose ps
   ```

4. **Firewall & Router Forwarding (Self-Hosting):**
   - Open inbound ports `80, 10200, 10300, 25565` (TCP) and `10100` (UDP) in Windows Firewall.
   - Forward `80/TCP`, `10200/TCP`, `10300/TCP`, and `10100/UDP` on your router to your host's LAN IP.
   - If your ISP uses a dynamic public IP, configure `scripts/cloudflare-ddns.ps1` with a scoped Cloudflare `Zone:DNS:Edit` token.

---

## Development & Useful Commands

### Root (`package.json` & `Makefile`)
- `npm run migrate` — Run PostgreSQL migrations
- `npm run live` / `login` / `main` / `tcp` / `matchmaker` / `settlement` / `admin` — Run individual Node services
- `npm run repo-smoke` / `room-smoke` — Run smoke tests
- `make proto` — Regenerate Go protobuf bindings from `proto/bus/*.proto`
- `make bus-smoke-node` / `make bus-smoke-go` — Verify Redis pub-sub bus

### Auth Workspace (`auth/package.json`)
- `npm run dev:backend` — Run `connect-server` and `login-server` with nodemon
- `npm run start:connect` / `npm run start:login` — Start auth services in production mode
- `npm run migrate:pg` — Migrate auth data from MongoDB to PostgreSQL

---

## Client Compatibility
- **Game Version:** Free Fire `1.70.x` (`1.70.0` / `1.70.1` / `1.70.4`)
- **Architecture:** `arm64-v8a` (requires 64-bit Android devices or **BlueStacks Pie 64-bit** with OpenGL)
