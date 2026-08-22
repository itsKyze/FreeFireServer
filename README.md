<div align="center">

<p align="center">
  <img src="https://readme-typing-svg.herokuapp.com?font=JetBrains+Mono&weight=800&size=28&pause=1000&color=00F8B9&center=true&vCenter=true&width=800&lines=🎮+FreeFireServer+(EUXISS+Engine);⚡+Distributed+Microservices+Architecture;🚀+High-Throughput+Go+UDP+Match+Server;🔐+Enterprise+Auth+%2B+Discord+OAuth;🌐+Dedicated+CDN+Asset+Pipeline;&repeat=true" alt="Typing SVG"/>
</p>

# 🎮 FreeFireServer (EUXISS Engine)

**Enterprise-grade, distributed, high-performance server emulator for Free Fire (OB32 / 1.70.x & newer builds).**

<p align="center">
  <img src="https://skillicons.dev/icons?i=nodejs,go,docker,postgres,redis,linux,nginx,cloudflare" alt="Tech Stack" />
</p>

<p align="center">
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-v20+-026e00?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js"/></a>
  <a href="https://golang.org/"><img src="https://img.shields.io/badge/Go-v1.21+-00ADD8?style=for-the-badge&logo=go&logoColor=white" alt="Go"/></a>
  <a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-16+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/></a>
  <a href="https://redis.io/"><img src="https://img.shields.io/badge/Redis-7+-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis"/></a>
  <a href="https://traefik.io/"><img src="https://img.shields.io/badge/Traefik-v3-24A1C1?style=for-the-badge&logo=traefik&logoColor=white" alt="Traefik"/></a>
</p>

</div>

---

## 📑 Table of Contents

- [📖 Architecture Overview](#-architecture-overview)
- [🏗️ System Topology & Flowchart](#️-system-topology--flowchart)
- [🧩 Microservices Breakdown](#-microservices-breakdown)
- [🎮 Game Modes & Battle Engine](#-game-modes--battle-engine)
- [🏠 Custom Rooms & Advanced Settings](#-custom-rooms--advanced-settings)
- [🌐 Dedicated CDN & Asset Pipeline](#-dedicated-cdn--asset-pipeline)
- [💾 Data Storage & State Architecture](#-data-storage--state-architecture)
- [🤖 Discord Administration Bot](#-discord-administration-bot)
- [🛡️ Security, Anti-Cheat & Auth Guard](#️-security-anti-cheat--auth-guard)
- [📂 Repository Structure](#-repository-structure)
- [⚙️ Prerequisites & Environment](#️-prerequisites--environment)
- [🚀 Production Deployment (Docker Compose)](#-production-deployment-docker-compose)
- [💻 Local Development Setup (Windows / Linux)](#-local-development-setup-windows--linux)
- [🌐 Network, Ports & Cloudflare DNS Matrix](#-network-ports--cloudflare-dns-matrix)
- [📱 Client Configuration & APK Patching](#-client-configuration--apk-patching)
- [🧪 Testing & Administration Scripts](#-testing--administration-scripts)
- [❓ Troubleshooting & Error Codes](#-troubleshooting--error-codes)
- [📜 License & Legal Notice](#-license--legal-notice)

---

## 📖 Architecture Overview

**FreeFireServer (EUXISS Engine)** is an enterprise-grade, distributed server emulator for **Free Fire (OB32 / 1.70.x & newer builds)**. Engineered for high concurrency, competitive tickrates, and horizontal scaling, the server decouples game logic across isolated microservices connected via high-speed Redis event buses, persistent AES TCP sockets, and a dedicated Go UDP realtime combat engine.

### Core Architectural Principles:

1. **Fault-Tolerant Microservices:** Independent failure domains for Live, Login, Main, Gateway, Matchmaker, Match Combat, Settlement, and Auth services.
2. **Zero-Downtime Rolling Updates:** Stateful match drain ensures existing combat instances conclude before containers swap.
3. **Dedicated Asset CDN Pipeline:** Localized CDN delivery for client downloads, hot updates (`ABHotUpdates`), and optional resource packages.
4. **Dual Auth & Key Gateway:** Discord OAuth2 role-gated access with programmatic key verification and token exchange.
5. **Real-time Event Settlement:** Non-blocking combat event processing with idempotent rewards and rating settlement via Redis Streams.

---

## 🏗️ System Topology & Flowchart

```mermaid
flowchart TD
    subgraph ClientLayer [Game Client & Web Users]
        Client[Free Fire APK / Client]
        WebUser[Web Browser / Portal User]
    end

    subgraph EdgeLayer [Edge Routing & Ingress]
        Cloudflare[Cloudflare Edge / DNS]
        Traefik[Traefik v3 Reverse Proxy & TLS]
    end

    subgraph Microservices [Application Microservices Tier]
        LiveSvc[Live & CDN Server :3000]
        LoginSvc[Login Handshake Server :3001]
        MainSvc[Main Game API :3002]
        AuthConnect[Auth Connect SDK Bridge :5000]
        AuthLogin[Auth Web & OAuth Portal :25565]
        GatewaySvc[TCP Gateway AES Socket :10300]
        MatchmakerSvc[Distributed Matchmaker Worker]
        SettlementSvc[Settlement Ledger Worker]
    end

    subgraph CombatFleet [Realtime Combat Fleet]
        Match1[Go Match Server #1 :10100 UDP]
        MatchN[Go Match Server #N UDP Fleet...]
    end

    subgraph Persistence [Data & Bus Tier]
        Redis[(Redis 7 Cluster / Streams / PubSub)]
        Postgres[(PostgreSQL 16 Multi-Schema)]
    end

    subgraph OpsTier [Operations & Management]
        DiscordBot[Discord Admin Bot]
        Adminer[Adminer Web DB GUI :8088]
    end

    Client -->|HTTPS / Version & CDN| Cloudflare
    Client -->|HTTPS / Handshake & APIs| Cloudflare
    WebUser -->|HTTPS / Web Auth & Registration| Cloudflare
    Cloudflare -->|HTTP / TLS Edge| Traefik

    Traefik -->|Proxy :3000| LiveSvc
    Traefik -->|Proxy :3001| LoginSvc
    Traefik -->|Proxy :3002| MainSvc
    Traefik -->|Proxy :5000| AuthConnect
    Traefik -->|Proxy :25565| AuthLogin

    Client -->|Raw AES TCP Socket| GatewaySvc
    Client -->|Direct UDP Gameplay| CombatFleet

    GatewaySvc <-->|Presence & Queues| Redis
    MatchmakerSvc <-->|Leader Lease & Queues| Redis
    MatchmakerSvc -->|Allocates Match| CombatFleet
    CombatFleet -->|Stream: match.result| Redis
    SettlementSvc -->|Consumes Results| Redis
    SettlementSvc -->|Idempotent Ledger| Postgres

    LoginSvc <--> Postgres
    MainSvc <--> Postgres
    AuthLogin <--> Postgres
    DiscordBot <--> Postgres
    DiscordBot <--> Redis
    Adminer <--> Postgres
```

---

## 🧩 Microservices Breakdown

| Service            | Internal Port | Public Port      | Protocol       | Main Responsibility                                                                          |
| :----------------- | :------------ | :--------------- | :------------- | :------------------------------------------------------------------------------------------- |
| **`live`**         | `3000`        | `19134` / `443`  | HTTP / HTTPS   | Serves `/live/ver.php`, client configuration, maintenance notices, and CDN assets.           |
| **`login`**        | `3001`        | `19132` / `443`  | HTTP / HTTPS   | Authenticates credentials, verifies sessions, provisions player UIDs, checks ban state.      |
| **`main`**         | `3002`        | `19133` / `443`  | HTTP / HTTPS   | Handles 100+ game handlers: Inventory, Skins, Outfits, Ranks, Friends, Mail, Quests.         |
| **`gateway`**      | `10300`       | `10300` / `8084` | TCP (AES)      | Persistent bidirectional socket for server push notifications, party events, lobby presence. |
| **`matchmaker`**   | Internal      | —                | Redis Worker   | Reads matchmaking queues, allocates match fleet instances, and distributes game tickets.     |
| **`match`**        | `10100`       | `10100`          | UDP            | High-performance Go binary executing combat simulation, projectile physics, safe zones.      |
| **`settlement`**   | Internal      | —                | Redis Worker   | Consumes `stream:match.result` and commits match scores, EXP, Gold, and rating increments.   |
| **`auth-login`**   | `25565`       | `25565` / `443`  | HTTP / HTTPS   | Web authentication UI, user registration, access key verification portal, downloads.         |
| **`auth-connect`** | `5000`        | `5000` / `443`   | HTTP / HTTPS   | Garena Beetalk SDK & Facebook OAuth compatibility bridge for mobile client login.            |
| **`discord-bot`**  | Internal      | —                | Node.js Worker | Full server moderation, economy adjustment, broadcast announcements, key generation.         |
| **`adminer`**      | `8080`        | `8088`           | HTTP           | Web UI for viewing and managing PostgreSQL database tables and records.                      |

---

## 🎮 Game Modes & Battle Engine

The server implements full opcode support for standard and custom competitive game modes:

```text
┌────────────────────────┬────────────┬────────────┬─────────────────────────────┐
│ Mode Name              │ Game Mode  │ Match Mode │ Map Visual / Asset Card     │
├────────────────────────┼────────────┼────────────┼─────────────────────────────┤
│ Battle Royale Ranked   │ Mode 1     │ Mode 2     │ assets/maps/br_ranked.png   │
│ Battle Royale Classic  │ Mode 2     │ Mode 1     │ assets/maps/br_ranked.png   │
│ Clash Squad Classic    │ Mode 7     │ Mode 1     │ assets/maps/cs_ranked.png   │
│ Clash Squad Ranked     │ Mode 15    │ Mode 6     │ assets/maps/cs_ranked.png   │
│ Training Grounds       │ Mode 23    │ Mode 5     │ assets/maps/lone_wolf.png   │
│ Lone Wolf 1v1 / 2v2    │ Mode 49    │ Mode 1     │ assets/maps/lone_wolf.png   │
└────────────────────────┴────────────┴────────────┴─────────────────────────────┘
```

- **Positional Replication:** Interpolated 20Hz/60Hz client movement updates with anti-teleport sanity checks.
- **Weapon System:** Server-side bullet damage calculation, headshot multipliers, weapon range falloff, and reload validation.
- **Dynamic Circle & Safe Zone:** Shrinking radiation zone with synchronized client damage ticks and safe zone centers.
- **Vehicle & Loot Synchronization:** Real-time vehicle physics interpolation, ground loot pickups, and air-drop dispatch.

---

## 🏠 Custom Rooms & Advanced Settings

The EUXISS engine includes comprehensive support for custom user-created rooms with full parameter customization:

- **Configurable Match Rules:**
  - `HP` pool scaling (100 HP, 200 HP, 500 HP).
  - Movement speed multipliers (100%, 150%, 200%).
  - Jump height scaling and fall damage toggles.
  - Unlimited Ammo / Limited Ammo modes.
  - Limited Gloo Wall counts / Unlimited Gloo Walls.
  - Gun Property (Skin attributes) enable/disable.
  - Environment settings (Day / Night / Weather).
- **Clash Squad Advanced Store:**
  - Round coin balance overrides.
  - Custom buy menu price lists per round.
  - Custom weapon loadout availability.
- **Spectator Slots & Observer Controls:**
  - Dedicated spectator slots with real-time kill feed and player camera switching.

---

## 🌐 Dedicated CDN & Asset Pipeline

The server includes a self-hosted, highly optimized CDN pipeline for client binary and asset distribution:

```text
cdn/
├── assets/
│   ├── branding/             # Server logos, main banners, and promo cards
│   │   ├── banner-main.png
│   │   ├── banner-secondary.png
│   │   ├── euxiss_baner2.png
│   │   └── logo.png
│   ├── maps/                 # Game mode selection preview cards
│   │   ├── br_ranked.png
│   │   ├── cs_ranked.png
│   │   └── lone_wolf.png
│   └── web/                  # Web portal screenshots and guide visual assets
│       ├── about-latency.png
│       ├── about-secure.png
│       ├── gameplay.png
│       └── tutorials/        # Step-by-step setup illustrations
├── common/                   # Shared in-game event assets (OB42, FFC, test)
├── downloads/                # Client installers (EuxissServer2022.xapk)
└── live/ABHotUpdates/        # Hot-update bundles and optional packages
    └── android/
        ├── 1.70.4/           # Core patch bundles (gameassetbundles, fileinfo)
        └── optional/         # Optional expansion packages (maps, audio, voices)
```

- **Smart Dynamic Resolution:** Express static fallback middleware automatically serves assets seamlessly across `/assets/`, `/downloads/`, `/live/`, and `/cdn/`.
- **Direct Clean Downloads:** Client installer served cleanly under `/downloads/EuxissServer2022.xapk`.

---

## 💾 Data Storage & State Architecture

### 1. PostgreSQL Relational Schemas

- **`public` Schema:**
  - `accounts`: User profile, player nickname, EXP, Level, Gold, Diamonds, Badges, Avatar, Banner.
  - `items` & `inventory`: Owned weapon skins, character outfits, emotes, bundles, pets, loot boxes.
  - `ranks`: BR (Battle Royale) and CS (Clash Squad) ratings, tiers, stars, win rates, kill counts.
  - `friends` & `friend_requests`: Social graph, presence state, pending invitations.
  - `match_results`: Idempotent ledger recording completed match IDs to prevent duplicate rewards.
- **`auth` Schema:**
  - `users`: Web accounts, Discord UID mapping (`dc_id`, `dc_email`), hashed passwords, roles (`admin`, `user`).
  - `access_keys`: Generated server license keys, expiry timestamps, redemption status, hardware lock.
  - `sessions` & `tokens`: Active session tokens, refresh tokens, hardware UUIDs, ban records.

### 2. Redis In-Memory Bus

- **Streams (`stream:match.result`):** High-throughput durable match event log consumed idempotently by the settlement worker.
- **PubSub Channels:** Cross-node player presence, direct messages, and real-time party push notifications across gateway replicas.
- **Leader Leases (`mm:leader`):** Distributed lock guaranteeing single-active matchmaker leadership with automatic failover.
- **Queues:** Matchmaking search tickets grouped by mode, map, and region.

---

## 🤖 Discord Administration Bot

An integrated Discord Bot (`discord-bot/`) allows server managers to administer the game stack directly from a private Discord moderation channel:

| Command        | Arguments                 | Description                                                                       |
| :------------- | :------------------------ | :-------------------------------------------------------------------------------- |
| `/stats`       | —                         | Displays live server status, connected players, active matches, and memory usage. |
| `/player`      | `<account_id / nickname>` | Fetches detailed profile, level, diamonds, rank, and inventory stats.             |
| `/players`     | —                         | Lists currently online players across all gateway instances.                      |
| `/setgems`     | `<account_id> <amount>`   | Directly credits or modifies diamond balance for a player.                        |
| `/setcoins`    | `<account_id> <amount>`   | Credits or modifies gold coin balance for a player.                               |
| `/setnickname` | `<account_id> <new_name>` | Updates player in-game name and checks for duplicate nicknames.                   |
| `/kick`        | `<account_id> [reason]`   | Instantly disconnects a player from the TCP gateway socket.                       |
| `/ban`         | `<account_id> [reason]`   | Bans an account from logging into the game.                                       |
| `/unban`       | `<account_id>`            | Lifts an active ban on an account.                                                |
| `/keygen`      | `<days> [amount] [type]`  | Generates access keys for user registration / server access.                      |
| `/keys`        | —                         | Shows recent active, expired, and redeemed access keys.                           |
| `/announce`    | `<message>`               | Sends a global push notification / billboard message to all connected players.    |
| `/maintenance` | `<true/false> [message]`  | Toggles maintenance mode and updates launcher announcement banner.                |
| `/services`    | —                         | Displays Docker container health and restart counts.                              |
| `/restart`     | `<service_name>`          | Safely triggers a Docker container restart for a specified microservice.          |
| `/logs`        | `<service_name> [lines]`  | Pulls recent log output from any running container.                               |

---

## 🛡️ Security, Anti-Cheat & Auth Guard

- **Replay Guard Protection:** Nonce verification and sliding timestamp windows (`REPLAY_WINDOW_MS`) to prevent packet replay attacks.
- **Signature & MD5 Validation:** Validates APK signature MD5 (`ALLOWED_SIGNATURE_MD5`) before allowing login.
- **Access Key License Verification:** Restricts registration to users holding valid generated license keys.
- **Hardware UUID Binding:** Binds player sessions to device hardware identifiers to mitigate multi-accounting and ban evasion.
- **Anti-Addiction Compliance:** Built-in configurable game session limits and age verification gates (`ANTI_ADDICTION_OPEN`).
- **Discord Security Webhooks:** Automatic alerts posted to Discord upon detection of suspicious actions, invalid packet structures, or failed admin authentications.

---

## 📂 Repository Structure

```text
FreeFireServer/
├── auth/                         # Authentication & Web Subsystem
│   ├── connect-server/           # Garena SDK / OAuth compatibility bridge (:5000)
│   ├── frontend/                 # Web portal (login, register, keys, download)
│   ├── login-server/             # Discord OAuth & session token manager (:25565)
│   └── shared/                   # Shared auth database models and utilities
├── cdn/                          # Self-hosted CDN distribution root
│   ├── assets/                   # Public UI assets, branding, and visual maps
│   ├── common/                   # Shared game event assets (OB42, FFC, test)
│   ├── downloads/                # Client installers (EuxissServer2022.xapk)
│   └── live/ABHotUpdates/        # Hot-update bundles and optional packages
├── config/                       # Static game tables, items, and server presets
├── discord-bot/                  # Discord slash command administration bot
│   ├── commands/                 # Bot command handlers (ban, keygen, setgems, etc.)
│   ├── deploy-commands.js        # Discord API slash command registration script
│   └── index.js                  # Bot client initialization and event loop
├── docker/                       # Production Dockerfiles (node, match, bot, auth)
├── docs/                         # Extended documentation & deployment guides
├── match-server/                 # Realtime UDP match server written in Go (:10100)
├── migrations/                   # PostgreSQL schema migrations (public & auth schemas)
├── protocol/                     # Protobuf definitions and CSV protocol maps
├── scripts/                      # Management scripts (CDN downloader, smoke tests)
├── src/                          # Core Node.js game services
│   ├── apps/                     # Express app modules (live, login, main)
│   ├── db/                       # Database repositories (Postgres / SQLite)
│   ├── handlers/                 # 100+ Game command handlers (Protobuf/JSON)
│   ├── routes/                   # HTTP route controllers
│   ├── servers/                  # Microservice entry points (live, login, main, tcp, settlement)
│   └── tcp/                      # AES socket gateway and matchmaker
├── docker-compose.yml            # Complete stack orchestration manifest
├── package.json                  # Root Node.js dependencies and run scripts
└── start_server.bat              # Windows local development one-click launcher
```

---

## ⚙️ Prerequisites & Environment

| Dependency         | Minimum Version | Recommended | Role                              |
| :----------------- | :-------------- | :---------- | :-------------------------------- |
| **Docker Engine**  | v24.0+          | Latest      | Container runtime                 |
| **Docker Compose** | v2.20+          | Latest      | Multi-container composition       |
| **Node.js**        | v18.0.0+        | v20.x LTS   | Game microservices engine         |
| **Go Compiler**    | v1.21+          | v1.22+      | Realtime UDP combat server        |
| **PostgreSQL**     | v14.0+          | v16.x       | Relational account & player store |
| **Redis**          | v7.0+           | v7.2+       | Streaming event bus & caching     |

---

## 🚀 Production Deployment (Docker Compose)

### 1. Clone the Codebase

```bash
git clone https://github.com/your-organization/FreeFireServer.git
cd FreeFireServer
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and set your server domains, public IP, and secure tokens:

```env
# ==========================================
# 🌐 Domain & Network Routing
# ==========================================
PUBLIC_IP=YOUR_SERVER_PUBLIC_IP
LIVE_DOMAIN=live.yourdomain.com
LOGIN_DOMAIN=login.yourdomain.com
MAIN_DOMAIN=main.yourdomain.com
CDN_DOMAIN=https://cdn.yourdomain.com
AUTH_LOGIN_DOMAIN=auth.yourdomain.com
AUTH_CONNECT_DOMAIN=connect.yourdomain.com
EUXISS_DOMAIN=euxiss.yourdomain.com
DOWNLOAD_DOMAIN=download.yourdomain.com
TCP_PUBLIC_HOST=gateway.yourdomain.com
MATCH_PUBLIC_HOST=match.yourdomain.com

# ==========================================
# 🌐 CDN Configuration
# ==========================================
CDN_URL=https://cdn.yourdomain.com/live/ABHotUpdates/

# ==========================================
# 🔐 Database & Secret Keys
# ==========================================
POSTGRES_USER=ff_admin
POSTGRES_PASSWORD=YOUR_STRONG_DATABASE_PASSWORD_HERE
POSTGRES_DB=freefire
DATABASE_URL=postgresql://ff_admin:YOUR_STRONG_DATABASE_PASSWORD_HERE@postgres:5432/freefire

MATCH_JWT_SECRET=YOUR_SECURE_MATCH_JWT_SECRET_TOKEN_HERE
APP_ID=YOUR_DISCORD_APP_ID
APP_SECRET=YOUR_DISCORD_APP_SECRET
DISCORD_CLIENT_ID=YOUR_DISCORD_CLIENT_ID
DISCORD_CLIENT_SECRET=YOUR_DISCORD_CLIENT_SECRET
OAUTH_STATE_SECRET=YOUR_OAUTH_STATE_SIGNING_SECRET_HERE

# ==========================================
# 🤖 Discord Administration Bot (Optional)
# ==========================================
DISCORD_BOT_TOKEN=YOUR_DISCORD_BOT_TOKEN_HERE
ADMIN_DISCORD_GUILD_ID=YOUR_DISCORD_SERVER_GUILD_ID
ADMIN_DISCORD_ROLE_ID=YOUR_ADMIN_ROLE_ID
ADMIN_DISCORD_CHANNEL_ID=YOUR_ADMIN_LOG_CHANNEL_ID
DISCORD_SECURITY_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN
```

### 3. Launch Cluster

```bash
# Build and run all services in background
docker compose up -d

# Inspect live cluster logs
docker compose logs -f
```

### 4. Verify Health

Check that all containers are healthy:

```bash
docker compose ps
```

---

## 💻 Local Development Setup (Windows / Linux)

### On Windows:

1. Ensure Node.js (v18+) and Go (v1.21+) are installed.
2. Ensure PostgreSQL and Redis are running locally or via Docker.
3. Build the Go match server:
   ```cmd
   cd match-server
   go build -o match-server.exe main.go
   cd ..
   ```
4. Run the one-click development batch script:
   ```cmd
   start_server.bat
   ```

### On Linux / macOS:

1. Install dependencies:
   ```bash
   npm install
   cd auth && npm install && cd ..
   ```
2. Run database migrations:
   ```bash
   npm run migrate
   ```
3. Start the services:
   ```bash
   npm run dev
   ```

---

## 🌐 Network, Ports & Cloudflare DNS Matrix

### 🛡️ Firewall Rules (Port Table)

| Port        | Protocol | Service      | Description                           | Exposure                         |
| :---------- | :------- | :----------- | :------------------------------------ | :------------------------------- |
| **`80`**    | TCP      | Traefik      | HTTP reverse proxy and ACME challenge | **Public**                       |
| **`443`**   | TCP      | Traefik      | HTTPS secure edge                     | **Public**                       |
| **`10300`** | TCP      | Gateway      | Raw AES encrypted push socket         | **Public (Direct TCP)**          |
| **`10100`** | UDP      | Match Server | Real-time combat gameplay UDP         | **Public (Direct UDP)**          |
| **`8088`**  | TCP      | Adminer      | Web Database Management UI            | **Restricted / Internal**        |
| **`5432`**  | TCP      | PostgreSQL   | Relational Database Engine            | **Internal Only (Local/Docker)** |
| **`6379`**  | TCP      | Redis        | Cache & Event Bus                     | **Internal Only (Local/Docker)** |

### 📋 Cloudflare DNS Configuration

> [!IMPORTANT]
> Because **`gateway`** (TCP) and **`match`** (UDP) use raw binary sockets, they **must NOT** be proxied by Cloudflare HTTP proxy (Orange Cloud). Set them to **DNS Only (Gray Cloud)**.

| Record Type | Subdomain  | Value / Target          | Cloudflare Proxy Status       | Purpose                       |
| :---------- | :--------- | :---------------------- | :---------------------------- | :---------------------------- |
| **`A`**     | `cdn`      | `YOUR_SERVER_PUBLIC_IP` | 🟧 **Proxied (Orange Cloud)** | CDN Assets & Static Files     |
| **`A`**     | `download` | `YOUR_SERVER_PUBLIC_IP` | 🟧 **Proxied (Orange Cloud)** | Direct Client Downloads       |
| **`A`**     | `euxiss`   | `YOUR_SERVER_PUBLIC_IP` | 🟧 **Proxied (Orange Cloud)** | Landing Portal & Guides       |
| **`A`**     | `live`     | `YOUR_SERVER_PUBLIC_IP` | 🟧 **Proxied (Orange Cloud)** | Version checks & HotUpdates   |
| **`A`**     | `login`    | `YOUR_SERVER_PUBLIC_IP` | 🟧 **Proxied (Orange Cloud)** | Authentication handshakes     |
| **`A`**     | `main`     | `YOUR_SERVER_PUBLIC_IP` | 🟧 **Proxied (Orange Cloud)** | In-game API transactions      |
| **`A`**     | `auth`     | `YOUR_SERVER_PUBLIC_IP` | 🟧 **Proxied (Orange Cloud)** | Web Portal & Key Redemption   |
| **`A`**     | `connect`  | `YOUR_SERVER_PUBLIC_IP` | 🟧 **Proxied (Orange Cloud)** | Garena SDK / OAuth Bridge     |
| **`A`**     | `gateway`  | `YOUR_SERVER_PUBLIC_IP` | ⬛ **DNS Only (Gray Cloud)**  | Direct AES TCP Push Socket    |
| **`A`**     | `match`    | `YOUR_SERVER_PUBLIC_IP` | ⬛ **DNS Only (Gray Cloud)**  | Direct Real-time Combat UDP   |

---

## 📱 Client Configuration & APK Patching

1. Use an Android emulator (**BlueStacks 5**, **LDPlayer 9**, or a compatible Android device).
2. Download the client installer from `https://download.yourdomain.com/downloads/EuxissServer2022.xapk`.
3. Configure the client target endpoint inside `localConfig.json` or through APK asset patching:
   ```json
   {
     "verAddr": "https://live.yourdomain.com/live/"
   }
   ```
4. If testing locally over plain HTTP, specify port `19134`:
   ```json
   {
     "verAddr": "http://192.168.1.100:19134/live/"
   }
   ```
5. Launch the game, complete the authentication prompt, and enter the main server lobby.

---

## 🧪 Testing & Administration Scripts

The project includes an extensive suite of automated smoke tests and management utilities:

```bash
# Run core feature and opcode validation tests
node scripts/feature-smoke.js

# Test matchmaking queue, room allocation and tickets
node scripts/room-smoke.js

# Validate Clash Squad store, rounds and combat flow
node scripts/csadvanced-smoke.js

# Test Redis leader election and failover
node scripts/leader-smoke.js

# Test database repositories and schemas
node scripts/repo-smoke.js

# Test settlement stream ingestion and ledger
node scripts/settle-smoke.js

# Backfill and fix friendship database relationships
node scripts/backfill-friends.js

# Synchronize all CDN assets and hot-update packages
node scripts/download_all_cdn.js
```

---

## ❓ Troubleshooting & Error Codes

| Error / Symptom                          | Root Cause                                                | Solution                                                                        |
| :--------------------------------------- | :-------------------------------------------------------- | :------------------------------------------------------------------------------ |
| **"Download Facebook App" / Login Loop** | Client Facebook SDK expects Native SSO intent.            | Install Facebook or Facebook Lite in BlueStacks / Android, or use Guest login.  |
| **Code `2017` (Invalid Grant)**          | Expired, invalid, or unverified OAuth/Access token.       | Generate and redeem a valid access key on the auth portal (`/keys`).            |
| **Gateway Socket Timeout**               | Port `10300` blocked or Cloudflare Orange Cloud enabled.  | Ensure port `10300` is open and DNS record is set to **DNS Only (Gray Cloud)**. |
| **Match Connect Timeout**                | UDP Port `10100` blocked by VPS firewall.                 | Run `ufw allow 10100/udp` on your server.                                       |
| **Version Check Error (403)**            | Client version not listed in allow-list.                  | Update `ALLOWED_CLIENT_VERSIONS` (e.g. `1.70.4`) in `.env`.                     |
| **Database Connection Refused**          | PostgreSQL container is starting up or password mismatch. | Verify `DATABASE_URL` matches `POSTGRES_PASSWORD` in `.env`.                    |
| **Redis Stream Not Consumed**            | Settlement worker is disconnected or crashed.             | Check settlement worker logs via `docker compose logs -f settlement`.           |

---

## 📜 License & Legal Notice

This project is an independent community development and research emulator designed for educational, testing, and reverse-engineering research purposes.

- It is **not** affiliated with, sponsored by, or endorsed by **Garena** or **Free Fire**.
- All related trademarks, game assets, character designs, logos, and intellectual property remain the exclusive property of **Garena / Sea Group**.
