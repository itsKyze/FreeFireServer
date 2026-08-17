# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Commands

**Build**:  
`docker compose up --build` — builds and starts all services (Node apps, match server, PostgreSQL, Redis, Traefik).  
`cd match-server && go build -o match-server .` — builds the Go UDP match server binary.  
`npm install` — installs Node.js dependencies (run in root, auth/, and each app directory).

**Run / Start Server**:  
`docker compose up -d` — launches all microservices in the background (Traefik, Redis, PostgreSQL, Node apps, match server).  
`docker compose down` — gracefully shuts down all containers.  
`docker compose logs -f` — follows live logs across all services.

**Run Single Test**:  
`npm test` — runs the test suite (Jest/Mocha based on project config).  
`node scripts/bus-smoke.js` — runs the Node.js bus smoke test (requires Redis).  
`cd match-server && go test ./...` — runs Go unit tests for the match server.

**Lint / Format**:  
`npm run format` or `npx prettier --write .` — formats code according to project style.  
`npm run lint` — runs the linter if configured.

**Environment Setup**:  
1. Copy `.env.example` to `.env` and adjust variables for your environment.  
2. Never commit `.env` to Git (it's excluded by `.gitignore`).  
3. Key variables: `DATABASE_URL`, `REDIS_URL`, `MATCH_JWT_SECRET`, `APP_SECRET`, `OAUTH_STATE_SECRET`.

---

## Code Architecture & Structure (High-Level)

This repository is a **Free Fire server emulator** built as a microservices architecture. The core components:

### 1. Node.js Services (Express apps)
Located in `src/apps/` and `src/servers/`:
- **live.js** — Version handshake & `/live/ver.php` endpoint (port 19134)
- **login.js** — Account authentication & registration (port 19132)  
- **main.js** — Main game API endpoints & lobby logic (port 19133)
- **tcp.js** — TCP Gateway with persistent AES notification channel (port 8084/10300)
- **matchmaker.js** — Match processing from Redis queue
- **settlement.js** — Persists match rewards/stats to PostgreSQL
- **handlers/** — Individual game command handlers (100+ handlers for actions like ChooseRegion, ChooseLoadout, EPPurchase, etc.)

### 2. Go Match Server
Located in `match-server/`:
- Written in Go, handles UDP game traffic on port 10100
- Manages matchmaking, fleet instances, player positions, combat, safe zones
- Uses protocol buffers for message serialization
- Has anti-cheat subsystem (`match-server/cmd/anticheat/`)
- Test files under `match-server/*_test.go`

### 3. Protocol Layer
- `src/protocol/` — AES encryption, protocol definitions, router mapping
- `protocol/` — CSV data and formal protocol definitions (TCP_PROTOCOL.md, UDP_MATCH_PROTOCOL.md)
- `scripts/gen-proto.sh` — Generates Go bus protobuf bindings

### 4. Database & Caching
- **PostgreSQL** — Player accounts, clan data, match results (via Docker service `postgres`)
- **Redis** — Event bus, matchmaker leader election, match state queue
- **MongoDB** — Used by auth services as fallback storage
- `src/db/` — Database access layer (accounts.js, authStore.js, migrate.js)

### 5. Authentication & OAuth
- `auth/` — Discord OAuth "fbconnect" implementation
- `src/services/discordLogger.js` — Discord logging integration
- Environment variables: `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `APP_ID`, `APP_SECRET`

### 6. Project Structure Overview
```
FreeFireServer/
├── auth/                # Discord OAuth services (Connect + Login)
├── config/              # default.js, items.json, and game configs
├── data/                # Local SQLite fallback storage
├── docker/              # Dockerfiles for Node/Go services
├── docs/                # Additional documentation
├── match-server/        # Go match server (UDP, port 10100)
├── migrations/          # Database schema migrations (SQL files)
├── protocol/            # Protocol definitions & CSV data
├── scripts/             # Utility scripts (gen-proto.sh, bus-smoke.js, etc.)
├── src/                 # Core Node.js codebase
│   ├── apps/            # Express applications (live, login, main)
│   ├── servers/         # Server entry points (live.js, login.js, main.js, tcp.js, etc.)
│   ├── db/              # Database access layer
│   ├── handlers/        # Game command handlers (100+)
│   ├── tcp/             # TCP Gateway & Matchmaker logic
│   ├── bus/             # Redis message bus / NATS
│   ├── protocol/        # AES encryption, protos, router
│   ├── routes/          # API route definitions
│   └── ...
└── docker-compose.yml   # Full Docker orchestration manifest
```

### 7. Key Dependencies
- **Node.js** >= 16 (recommended >= 20)
- **Go** >= 1.21 (for match server)
- **PostgreSQL** 14+ (optional; server runs with local SQLite if empty)
- **Redis** 7+ (optional; matches work in local mode without it)
- **MongoDB** (used by auth services as fallback)

### 8. Development Workflow
- Modify game logic in `src/handlers/` or `src/servers/`
- Add new protocols in `src/protocol/` or `protocol/`
- Regenerate Go protobuf bindings: `make proto` (runs `scripts/gen-proto.sh`)
- Run bus smoke test: `make bus-smoke-node` (requires Redis)
- For Docker-based development: `docker compose up -d` then `docker compose logs -f` to monitor

### 9. Common Entry Points
- **Server start**: `docker compose up -d` (full stack) or `node src/server.js` (Node only)
- **Match server**: `cd match-server && ./match-server` (after `go build`)
- **Health checks**: `http://YOUR_IP:19134/live/ver.php`, `http://YOUR_IP:19132/`, `http://YOUR_IP:19133/`

### 10. Troubleshooting Quick Reference
- **Port conflict (`EADDRINUSE`)**: `fuser -k <port>/tcp` or `docker compose down` then restart
- **Matchmaker exits immediately**: Ensure `REDIS_URL` is set in `.env` or leave empty for local mode
- **Settlement exits immediately**: Ensure `DATABASE_URL` points to PostgreSQL or leave empty for SQLite
- **Client can't connect**: Verify `localConfig.json` `verAddr` points to `http://YOUR_SERVER_IP:19134/live/`, and required ports are open in firewall

---

## Important Notes from Existing Files

**README.md**:  
- Full setup & deployment guide with security warnings  
- Language options: English (README.md) and Arabic (README_AR.md)  
- Uses Docker Compose with Traefik reverse proxy  
- CI/CD via GitHub Actions on `main` branch push  

**Security**:  
- Never share `root` password, SSH keys, or `.env` contents  
- Never commit `.env` to Git  
- Change all default secrets before public deployment  
- Use non-root user in production  
- Close unused ports in firewall  

**Cursor/Copilot Notes (if applicable)**:  
- Code follows "FreeFireServer Markup Style"  
- Requires `[ServerOnly]`/`[ClientOnly]` annotations  
- New features must include performance profiling  
- Avoid modifying authentication logic without review

---

This CLAUDE.md enables future Claude Code instances to quickly grasp the repository's core structure, common commands, and development practices for this Free Fire server emulator.