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
- [⚔️ Realtime UDP Combat Engine (Go Match Server)](#️-realtime-udp-combat-engine-go-match-server)
  - [Actor-Per-Match Concurrency Model](#actor-per-match-concurrency-model)
  - [Multiplayer Synchronization & Opcodes](#multiplayer-synchronization--opcodes)
  - [Movement Batch Relay (Cmd 1001)](#movement-batch-relay-cmd-1001)
  - [Damage, Headshots & Combat Authoritativeness](#damage-headshots--combat-authoritativeness)
- [🎮 Game Modes & Battle Mechanics](#-game-modes--battle-mechanics)
- [🏠 Custom Room System & Advanced CS Shop](#-custom-room-system--advanced-cs-shop)
  - [Room Protocol Lifecycle (Proto 14)](#room-protocol-lifecycle-proto-14)
  - [Clash Squad Advanced Economy Customization](#clash-squad-advanced-economy-customization)
- [🌐 Dedicated CDN & Asset Pipeline](#-dedicated-cdn--asset-pipeline)
- [💾 Data Storage & State Architecture](#-data-storage--state-architecture)
  - [PostgreSQL Relational Schema & JSONB State](#postgresql-relational-schema--jsonb-state)
  - [Redis In-Memory Event Bus & Streams](#redis-in-memory-event-bus--streams)
  - [Database Migration & Cutover Guide](#database-migration--cutover-guide)
- [🎖️ Player Roles, V-Badges & Admin SQL Guide](#️-player-roles-v-badges--admin-sql-guide)
  - [Bitmask Role System](#bitmask-role-system)
  - [Database Administration Commands](#database-administration-commands)
  - [Color Nickname Formatting](#color-nickname-formatting)
- [🤖 Discord Administration Bot](#-discord-administration-bot)
- [🛡️ Security, Anti-Cheat & Auth Guard](#️-security-anti-cheat--auth-guard)
- [📂 Repository Structure](#-repository-structure)
- [⚙️ Prerequisites & Environment](#️-prerequisites--environment)
- [🚀 Production Deployment (Docker Compose & Edge)](#-production-deployment-docker-compose--edge)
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
2. **Actor-Per-Match Realtime Architecture:** Single-owner goroutine per match loop with lock-free message passing, eliminating mutex contention under high tick rates.
3. **Zero-Downtime Rolling Updates:** Stateful match drain ensures existing combat instances conclude before containers swap.
4. **Dedicated Asset CDN Pipeline:** Localized CDN delivery for client downloads, hot updates (`ABHotUpdates`), and optional resource packages.
5. **Dual Auth & Key Gateway:** Discord OAuth2 role-gated access with programmatic key verification and token exchange.
6. **Real-time Event Settlement:** Non-blocking combat event processing with idempotent rewards and rating settlement via Redis Streams.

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

## ⚔️ Realtime UDP Combat Engine (Go Match Server)

The combat subsystem (`match-server/`) is implemented as an ultra-low-latency Go binary handling up to 100+ concurrent match instances per core with sub-millisecond tick dispatch.

### Actor-Per-Match Concurrency Model

Instead of traditional shared-memory locking with complex mutex hierarchies (`mu`, `invMu`, `hpMu`), each match runs as an isolated actor goroutine:

- **Mailbox Dispatch:** All external packets (join, damage, movement, purchase, quit) are parsed by network reader goroutines and submitted into a buffered channel mailbox (`chan event`).
- **Dedicated Connection Writers:** Every connected player has an isolated `Writer` goroutine owning its monotonic sequence numbers, packet compression, and reliable retry logic.
- **Lock-Free State Loops:** Match state (rounds, health, safe zone, gloo walls, buy menu) is mutated exclusively by the single match goroutine, guaranteeing 0% data races.

### Multiplayer Synchronization & Opcodes

| Stream / Opcode | Frequency | Protocol Mechanism | Description |
| :--- | :---: | :--- | :--- |
| **`Cmd 1001` (UDP_PLAYER_STATE_SYNC)** | **~16 Hz (60ms)** | Batch VAR Broadcast (`CEJMAIHOFMM`) | Synchronizes remote positions, direction vectors, velocities, and animation states. |
| **`Cmd 900` (PRI Sync)** | **~5 Hz (200ms)** | Replicated Entity Payload (`SyncPRI`) | Replicates HP, Max HP, coins, awards, and team scores per RepID block. |
| **`Cmd 901` (GRI Sync)** | **~5 Hz (200ms)** | Game Runtime Info | Global match state, active round, game phase, and timer countdowns. |
| **`Cmd 1000` (SyncServerTime)** | **~4 Hz (250ms)** | 30Hz Server Time Sync | Synchronizes client render clocks and weapon cooldown countdowns. |
| **`Cmd 101` (PlayerJoin)** | On-Demand | Reliable S2C Event | Dynamic spawn injection for players entering matches and custom rooms. |
| **`Cmd 106` / `Cmd 107`** | Instant | Authoritative Combat | Weapon damage reports, hit body parts, armor calculations, and death events. |
| **`Cmd 117` (SafeZone)** | On-Change | Zone Geometry Sync | Dynamic circle center, radius, shrinking speeds, and out-of-zone damage ticks. |
| **`Cmd 388` (NotifyRevive)** | Round-Start | Entity Revive Stream | Respawns players at round boundaries without resetting faction assignments. |
| **`Cmd 407` / `Cmd 408`** | Buy-Phase | Shop & Economy | Purchases weapons, armor, gloo walls, and grenades during the preparation phase. |
| **`Cmd 409` (RoundResult)** | Round-End | Victory / Defeat Sequence | Broadcasts round MVP, team points, coins awarded, and triggers fade transitions. |
| **`Cmd 145` (ForceTeleport)** | Discrete | Position Override | Authoritative server teleportation for round spawns and boundary enforcement. |

### Movement Batch Relay (Cmd 1001)

The retail client uses quantized vector interpolation (`LookRotation` on direction vectors):

```text
[CEJMAIHOFMM Batch Header]
  ├── bool skipOwn (skips echoing state to source client)
  ├── int32 matchTime
  ├── uint32 tickSeq (monotonic sequence filter)
  └── List<CIBBLFMOMLK> PlayerStates
        ├── uint8 slot
        ├── int32[3] quantizedPos
        ├── int16[3] moveDirection
        ├── int16[3] velocity
        ├── uint8 moveState
        ├── uint8 flags
        └── int16[3] aimDirection
```

### Damage, Headshots & Combat Authoritativeness

1. The client sends a hit report via `Cmd 106` containing `attackerEID`, `victimEID`, `weaponID`, and `hitBodyPart` (Byte 9: `0 = Body`, `1 = Headshot`, `2 = Limb`).
2. The match server validates line-of-sight, weapon range falloff, and calculates headshot multipliers server-side.
3. Upon HP subtraction, an immediate out-of-band `Cmd 900` PRI update is dispatched to all clients, allowing the victim and spectators to render damage effects and blood animations without desync.

---

## 🎮 Game Modes & Battle Mechanics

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

## 🏠 Custom Room System & Advanced CS Shop

### Room Protocol Lifecycle (Proto 14)

Custom rooms ride **`EProtocol::Proto::ROOM = 14`** across the TCP gateway:

```mermaid
sequenceDiagram
    autonumber
    actor Host as Room Host
    actor Guest as Player / Spectator
    participant TCP as TCP Gateway (:10300)
    participant Redis as Redis Bus
    participant Match as Go Match Server (:10100)

    Host->>TCP: RoomCreateReq (Name, Mode, Settings, CS Advanced)
    TCP-->>Host: RoomInfo (Room ID, Slot Matrix, Code)
    Guest->>TCP: RoomJoinReq (Room ID, Password)
    TCP-->>Guest: RoomInfo
    TCP-->>Host: RoomJoinNtf (New member seated)
    Host->>TCP: RoomChangeReq / RoomSwitchSeatReq
    TCP-->>Host: RoomInfo / SwitchSeatNtf
    TCP-->>Guest: RoomInfo / SwitchSeatNtf
    Host->>TCP: RoomStartReq (Launch match)
    TCP->>Redis: Allocate Match Instance
    Redis-->>TCP: Match Assigned (Port :10100, Prepare Token)
    TCP-->>Host: MatchmakingSussNtf (server_addr, prepare_token)
    TCP-->>Guest: MatchmakingSussNtf (server_addr, prepare_token)
    Host->>Match: Cmd 440 Connect with Prepare Token
    Guest->>Match: Cmd 440 Connect with Prepare Token
```

### Clash Squad Advanced Economy Customization

The server parses packed configuration bitmasks (`room_setting`, `room_setting2`, `cs_advanced_setting`) allowing full customization:

- **Round Economy Overrides:** Base coins per round (Round 1: 500-1500, Subsequent: 1000-9999).
- **Custom Weapon Loadouts:** Per-round dynamic weapon pricing, removing or enabling restricted weapons (AWM, M1887, Desert Eagle).
- **Match Properties:** HP (100-500), Movement Speed (100%-200%), Jump Height, Infinite Ammo, Infinite Gloo Walls, Fall Damage toggle, Gun Properties (Skin buffs) toggle.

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

### PostgreSQL Relational Schema & JSONB State

The database uses a hybrid relational + document architecture for high query flexibility:

- **`public.accounts` Table:**
  - `account_id` (BIGINT PRIMARY KEY)
  - `nickname` (VARCHAR with `pg_trgm` fuzzy search index)
  - `level`, `exp`, `gold`, `diamonds`
  - `token` (INDEXED for fast TCP/HTTP session resumption)
  - `state` (JSONB containing deep inventory, equipped weapons, outfits, skill trees, and badges)
- **`public.match_results` Table:**
  - `match_id` (PRIMARY KEY)
  - `mode_id`, `winner_team`, `scores`
  - `settled_at` (Idempotent ledger ensuring no match grants double rewards)
- **`auth` Schema (`auth.guests`, `auth.keys`, `auth.users`):**
  - Discord OAuth account binding, hardware UUID locks, generated license keys.

### Redis In-Memory Event Bus & Streams

- **`proto/bus/envelope.proto`:** Unified cross-language binary contract shared between Go and Node.js.
- **Streams (`stream:match.result`):** High-throughput durable match event log consumed idempotently by the settlement worker.
- **PubSub Channels (`ps:<type>`):** Cross-node player presence, direct messages, and real-time party push notifications across gateway replicas.
- **Leader Leases (`mm:leader`):** Distributed lock guaranteeing single-active matchmaker leadership with automatic failover.
- **Queues:** Matchmaking search tickets grouped by mode, map, and region.

### Database Migration & Cutover Guide

To initialize or migrate data from legacy SQLite:

```bash
# 1. Apply PostgreSQL schema migrations
npm run migrate

# 2. Idempotently copy accounts.db into PostgreSQL
npm run migrate-data

# 3. Verify repository integrity with smoke tests
npm run repo-smoke
```

---

## 🎖️ Player Roles, V-Badges & Admin SQL Guide

### Bitmask Role System

The Unity client and server protocol interpret player roles through bitwise masks. Multiple roles can be combined by summing their values:

| Bit Value | Role Name | In-Game Visual & Behavioral Effect |
| :---: | :--- | :--- |
| **`1`** | 🎮 **GM (Game Master)** | Game master status, bypasses standard matchmaking constraints, match management tags. |
| **`2`** | 🏆 **Contestant** | Official verified Esports Tournament badge displayed on profile and banners. |
| **`4`** | 🔴 **Streamer (V-Badge)** | Grants the **Golden V-Badge (Verified)** on profile, in friend list, and room lobbies. |
| **`8`** | 📹 **Replay Master** | Unlocks advanced match replay recording and inspection features. |
| **`16`** | 🚪 **Room Master** | Custom Room host privileges and room moderation badge. |
| **`32`** | 🤝 **Room Partner** | Official event host badge with priority entry into full rooms. |
| **`64`** | ⭐ **Personage** | Official influencer and celebrity badge. |
| **`128`** | 🏢 **Company / Staff** | Official Garena / Server Staff identification. |
| **`256`** | 🛠️ **Dev / Test** | Developer sandbox testing permissions. |
| **`512`** | 🎨 **UGC Master** | Advanced Craftland map creation and sharing privileges. |
| **`87`** | 🛡️ **Admin Combo** | Standard Admin badge pack (GM + Contestant + Streamer + Room Master + Personage). |
| **`1023`** | 👑 **Master Owner** | **Highest Role:** Unlocks all 10 badges, Golden V-Badge, and full Root privileges. |

### Database Administration Commands

Execute these direct SQL commands via Docker to modify account roles and balances instantly:

```bash
# Assign Master Owner Role (1023)
docker compose exec -T postgres psql -U ff_admin -d freefire -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{role}', '1023'::jsonb) WHERE account_id = 10000001;"

# Assign V-Badge & Streamer Role (4)
docker compose exec -T postgres psql -U ff_admin -d freefire -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{role}', '4'::jsonb) WHERE account_id = 10000001;"

# Add 999,999 Diamonds
docker compose exec -T postgres psql -U ff_admin -d freefire -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{gems}', '999999'::jsonb) WHERE account_id = 10000001;"

# Add 999,999 Gold Coins
docker compose exec -T postgres psql -U ff_admin -d freefire -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{gold}', '999999'::jsonb) WHERE account_id = 10000001;"

# Set Account Level to 80
docker compose exec -T postgres psql -U ff_admin -d freefire -c "UPDATE accounts SET level = 80, state = jsonb_set(COALESCE(state, '{}'::jsonb), '{level}', '80'::jsonb) WHERE account_id = 10000001;"

# Ban Player Account
docker compose exec -T postgres psql -U ff_admin -d freefire -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{banned}', 'true'::jsonb) WHERE account_id = 10000001;"

# Unban Player Account
docker compose exec -T postgres psql -U ff_admin -d freefire -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{banned}', 'false'::jsonb) WHERE account_id = 10000001;"
```

### Color Nickname Formatting

The client parses standard rich-text hexadecimal color codes in nicknames:

```bash
# OWNER (Red [FF0000] Tag + Blue [0000FF] Name)
docker compose exec -T postgres psql -U ff_admin -d freefire -c "UPDATE accounts SET nickname = '[b][FF0000]OWNER [0000FF]EUXISS', state = jsonb_set(COALESCE(state, '{}'::jsonb), '{nickname}', '\"[b][FF0000]OWNER [0000FF]EUXISS\"') WHERE account_id = 10000001;"

# ADMIN (Yellow [FFFF00] Tag + Neon Green [00F8B9] Name)
docker compose exec -T postgres psql -U ff_admin -d freefire -c "UPDATE accounts SET nickname = '[b][FFFF00]ADMIN [00F8B9]MALEK', state = jsonb_set(COALESCE(state, '{}'::jsonb), '{nickname}', '\"[b][FFFF00]ADMIN [00F8B9]MALEK\"') WHERE account_id = 10000001;"

# DEV (Purple [800080] Tag + Cyan [00FFFF] Name)
docker compose exec -T postgres psql -U ff_admin -d freefire -c "UPDATE accounts SET nickname = '[b][800080]DEV [00FFFF]PLAYER', state = jsonb_set(COALESCE(state, '{}'::jsonb), '{nickname}', '\"[b][800080]DEV [00FFFF]PLAYER\"') WHERE account_id = 10000001;"
```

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

## 🚀 Production Deployment (Docker Compose & Edge)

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
| **`download`** | `download` | `YOUR_SERVER_PUBLIC_IP` | 🟧 **Proxied (Orange Cloud)** | Direct Client Downloads       |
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
