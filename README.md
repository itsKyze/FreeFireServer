# 🎮 FreeFireServer (EUXISS Engine)

<div align="center">

![Free Fire Server Banner](https://cdn.11-eleven.xyz/assets/branding/banner-main.png)

### High-Performance Free Fire Server Emulator & Microservices Architecture

[![Node.js](https://img.shields.io/badge/Node.js-v20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Go](https://img.shields.io/badge/Go-v1.21+-00ADD8?style=for-the-badge&logo=go&logoColor=white)](https://golang.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7+-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Traefik](https://img.shields.io/badge/Traefik-v3-24A1C1?style=for-the-badge&logo=traefik&logoColor=white)](https://traefik.io/)

🌐 **Language / اللغة:** **[English 🇬🇧](README.md)** | **[العربية 🇸🇦](README_AR.md)**

</div>

---

## 📖 Overview

**FreeFireServer** is a production-grade, distributed server emulator for **Free Fire (OB32 / 1.70.x & newer)**. Designed with a modular microservice architecture, it features zero-downtime hot-reloads, an enterprise CDN pipeline, Discord OAuth authentication, AES TCP notification gateways, and a high-throughput UDP realtime match engine written in Go.

---

## 🏗️ Architecture & Topology

```mermaid
flowchart TD
    subgraph ClientLayer ["📱 Client Layer"]
        Client["Free Fire Client / Emulator\n(OB32 / 1.70.4)"]
    end

    subgraph Edge ["🌐 Edge & Ingress Layer (Traefik v3 / Cloudflare)"]
        EdgeProxy["Traefik Reverse Proxy\n(HTTPS :443 / TCP :10300 / HTTP :80)"]
    end

    subgraph Services ["⚡ Microservices Tier"]
        LiveService["Live & CDN Service\n(ver.php / ABHotUpdates / Assets)"]
        LoginService["Login & Account Service\n(Auth & MajorLogin)"]
        MainService["Main Game Server\n(Lobby, Inventory, Items, Rank)"]
        GatewayService["TCP Gateway (AES Socket)\n(Push Notifications & Events)"]
        AuthLogin["Auth Web Portal\n(Sign In, Register, Keys, Admin)"]
        AuthConnect["Connect SDK Service\n(Garena / FB OAuth Token Bridge)"]
    end

    subgraph MatchCluster ["🎯 Realtime Engine"]
        MatchMaker["Matchmaker Worker\n(Redis Queue & Allocation)"]
        MatchServer["Go UDP Match Instance (:10100)\n(Realtime Combat & Physics)"]
        Settlement["Settlement Engine\n(Match Results & Rewards)"]
    end

    subgraph Persistence ["💾 Storage Layer"]
        Postgres[(PostgreSQL 14+\nPlayer State, Accounts, Auth)]
        Redis[(Redis 7+\nStreams, PubSub & Leader Lease)]
    end

    Client --> EdgeProxy
    Client -.->|UDP Direct :10100| MatchServer

    EdgeProxy --> LiveService
    EdgeProxy --> LoginService
    EdgeProxy --> MainService
    EdgeProxy --> GatewayService
    EdgeProxy --> AuthLogin
    EdgeProxy --> AuthConnect

    GatewayService --> MatchMaker
    MatchMaker --> Redis
    MatchServer --> Redis
    Settlement --> Redis
    Settlement --> Postgres

    LiveService --> Postgres
    LoginService --> Postgres
    MainService --> Postgres
    AuthLogin --> Postgres
    AuthConnect --> Postgres
```

---

## 🌟 Key Features

- 🚀 **High-Throughput Match Engine (Go UDP):** Handles real-time combat, positional replication, and hit registration with minimal latency.
- 🔐 **Dual Auth & Key Gateway:** Fully integrated with Discord OAuth, custom access keys, automated key handoffs, and admin moderation roles.
- 📦 **Native CDN & Asset Engine:** Self-hosted CDN delivering game patches (`ABHotUpdates`), optional resource bundles (clothes, maps, pets, voices), and client downloads.
- 🎮 **Supported Game Modes:**
  - **Battle Royale Ranked & Classic** (Bermuda / Purgatory)
  - **Clash Squad Ranked & Classic**
  - **Lone Wolf 1v1 / 2v2**
  - **Training Grounds (Alpha Island)**
- 🛡️ **Anti-Tamper & Security:** Replay guard protection, packet checksum validation, token signing (HS256 JWT), and client signature MD5 enforcement.
- 🔄 **Automated CI/CD:** GitHub Actions pipeline building multi-architecture Docker images pushed to GHCR with auto-deployment.

---

## 📂 Repository Structure

```text
FreeFireServer/
├── auth/                         # Authentication subsystem
│   ├── connect-server/           # Garena SDK / OAuth compatibility bridge
│   ├── frontend/                 # Web portal (login, register, keys, admin, download)
│   ├── login-server/             # Discord OAuth & session token manager
│   └── shared/                   # Shared auth database models and utilities
├── cdn/                          # Self-hosted CDN distribution root
│   ├── assets/                   # Public UI assets, branding, and visual maps
│   │   ├── branding/             # Server logos and hero banners
│   │   ├── maps/                 # Game mode visual preview cards
│   │   └── web/                  # Portal screenshots and tutorials
│   ├── common/                   # Shared game event assets (OB42, FFC, test)
│   ├── downloads/                # Client installers (Euxiss Server XAPK)
│   └── live/ABHotUpdates/        # Hot-update bundles and optional packages
├── config/                       # Static game tables, items, and server presets
├── docker/                       # Production Dockerfiles (node, match, bot)
├── match-server/                 # Realtime UDP match server written in Go
├── migrations/                   # PostgreSQL schema migrations
├── protocol/                     # Protobuf definitions and CSV maps
├── scripts/                      # Management scripts (CDN downloader, smoke tests)
├── src/                          # Core Node.js game services
│   ├── apps/                     # Express app modules (live, login, main)
│   ├── db/                       # Database repositories (Postgres / SQLite)
│   ├── handlers/                 # 100+ Game command handlers (Protobuf/JSON)
│   ├── servers/                  # Entry points (live, login, main, tcp, settlement)
│   └── tcp/                      # AES socket gateway and matchmaker
├── docker-compose.yml            # Complete stack orchestration manifest
└── start_server.bat              # Windows local development runner
```

---

## ⚙️ Prerequisites

| Dependency | Minimum Version | Recommended | Role |
| :--- | :--- | :--- | :--- |
| **Docker & Compose** | v24.0+ / Compose v2.20+ | Latest | Container orchestration |
| **Node.js** | v18.0.0+ | v20.x LTS | Server runtime |
| **Go** | v1.21+ | v1.22+ | Match server binary compilation |
| **PostgreSQL** | v14.0+ | v16.x | Primary relational store |
| **Redis** | v7.0+ | v7.2+ | Event streams & Matchmaker leader lease |

---

## 🚀 Quick Start (Docker Deployment)

### 1. Clone & Prepare Environment

```bash
git clone https://github.com/euxiss/FreeFireServer.git
cd FreeFireServer

# Copy the environment template
cp .env.example .env
```

### 2. Configure Environment Variables (`.env`)

Edit `.env` and set your server's public IP / domains and secure secrets:

```env
# Server Networking
PUBLIC_IP=YOUR_SERVER_IP
LIVE_DOMAIN=live.yourdomain.com
LOGIN_DOMAIN=login.yourdomain.com
MAIN_DOMAIN=main.yourdomain.com
CDN_DOMAIN=cdn.yourdomain.com
AUTH_LOGIN_DOMAIN=auth.yourdomain.com
AUTH_CONNECT_DOMAIN=connect.yourdomain.com

# CDN URL for game client
CDN_URL=https://cdn.yourdomain.com/live/ABHotUpdates/

# Security Secrets (Must be changed!)
MATCH_JWT_SECRET=your_long_random_jwt_secret_key_here
POSTGRES_PASSWORD=your_secure_postgres_password
APP_SECRET=your_secure_app_secret
OAUTH_STATE_SECRET=your_oauth_state_secret
```

### 3. Launch the Stack

```bash
# Start all microservices in detached mode
docker compose up -d

# Inspect live logs across all containers
docker compose logs -f
```

---

## 🌐 Public Ports & DNS Matrix

Ensure the following ports and DNS records are configured in your firewall and DNS provider (e.g. Cloudflare):

### 🛡️ Port Forwarding / Firewall Rules

| Port | Protocol | Service | Description |
| :--- | :--- | :--- | :--- |
| **`80`** | TCP | Traefik Ingress | HTTP routing and ACME challenge |
| **`443`** | TCP | Traefik Ingress | HTTPS edge termination |
| **`10300` / `8084`** | TCP | TCP Gateway | Persistent AES socket for client notifications |
| **`10100`** | UDP | Match Server | Direct UDP realtime game socket |
| **`19134`** | TCP | Live Server | Version verification endpoint (`/live/ver.php`) |
| **`19132`** | TCP | Login Server | Game client login handshake |
| **`19133`** | TCP | Main Server | Main game API and profile sync |

### 📋 Cloudflare DNS Configuration

| Type | Name | Target / IP | Proxy Status | Description |
| :--- | :--- | :--- | :--- | :--- |
| **`A`** | `cdn` | `YOUR_SERVER_IP` | 🟧 **Proxied** | CDN Assets & Game Downloads |
| **`A`** | `live` | `YOUR_SERVER_IP` | 🟧 **Proxied** | Version endpoint & HotUpdates |
| **`A`** | `login` | `YOUR_SERVER_IP` | 🟧 **Proxied** | Game Login Handshake |
| **`A`** | `main` | `YOUR_SERVER_IP` | 🟧 **Proxied** | Main Game Server API |
| **`A`** | `auth` | `YOUR_SERVER_IP` | 🟧 **Proxied** | Web Portal & Key Verification |
| **`A`** | `connect` | `YOUR_SERVER_IP` | 🟧 **Proxied** | SDK OAuth Bridge |
| **`A`** | `gateway` | `YOUR_SERVER_IP` | ⬛ **DNS Only (Gray)** | Direct TCP Gateway socket |
| **`A`** | `match` | `YOUR_SERVER_IP` | ⬛ **DNS Only (Gray)** | Direct UDP Match Server socket |

---

## 📱 Client APK & Emulator Setup

1. Install **BlueStacks**, **LDPlayer**, or your preferred Android environment.
2. Download the client from your CDN portal:
   ```text
   https://cdn.yourdomain.com/downloads/Euxiss_Server_2022.xapk
   ```
3. To point an existing client build to your server, configure `localConfig.json` inside the game data:
   ```json
   {
     "verAddr": "http://YOUR_SERVER_IP:19134/live/"
   }
   ```
4. Launch the game, sign in using your Web Auth account or Guest, and enjoy!

---

## 🛠️ Development & Local Testing

### Running Standalone (Without Docker)

```bash
# 1. Install Node.js dependencies
npm install
(cd auth && npm install)

# 2. Build the Match Server binary
cd match-server
go build -o match-server .
cd ..

# 3. Start local development cluster
./start_server.bat
```

### Running the Comprehensive Test Suite

```bash
# Run automated feature smoke tests
node scripts/feature-smoke.js

# Test matchmaking and room allocation
node scripts/room-smoke.js
node scripts/csadvanced-smoke.js
```

---

## 🔒 Security Best Practices

- **Never commit `.env` or SSH keys** to source control.
- Use Cloudflare TLS in **Full (Strict)** mode with authenticated origin pulls.
- Keep the `MATCH_JWT_SECRET` synchronized between Node.js services and the Go match server.
- Set `AUTH_ENFORCE_BANS=true` in production to enforce real-time hardware and account bans.

---

## 📜 License & Legal Disclaimer

This project is an independent community development and research initiative. It is not affiliated with, endorsed by, or associated with **Garena** or **Free Fire**. All trademarks and game assets belong to their respective owners.
