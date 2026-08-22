<div align="center">

# 🎮 FreeFireServer (EUXISS Engine)

<p align="center">
  <img src="https://readme-typing-svg.herokuapp.com?font=JetBrains+Mono&weight=700&size=26&pause=1000&color=00F8B9&center=true&vCenter=true&width=800&lines=🎮+FreeFireServer+(EUXISS+Engine);⚡+Distributed+Microservices+Architecture;🚀+High-Performance+Go+UDP+Match+Server;🔐+Enterprise+Auth+%2B+Discord+OAuth;🌐+Dedicated+CDN+Asset+Pipeline;&repeat=true" alt="Typing SVG"/>
</p>

![Free Fire Server Banner](https://cdn.11-eleven.xyz/assets/branding/banner-main.png)

<p align="center">
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-v20+-026e00?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js"/></a>
  <a href="https://golang.org/"><img src="https://img.shields.io/badge/Go-v1.21+-00ADD8?style=for-the-badge&logo=go&logoColor=white" alt="Go"/></a>
  <a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-14+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/></a>
  <a href="https://redis.io/"><img src="https://img.shields.io/badge/Redis-7+-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis"/></a>
  <a href="https://traefik.io/"><img src="https://img.shields.io/badge/Traefik-v3-24A1C1?style=for-the-badge&logo=traefik&logoColor=white" alt="Traefik"/></a>
</p>

<p align="center">
  🌐 <strong>Language / اللغة:</strong> <strong><a href="README.md">English 🇬🇧</a></strong> | <strong><a href="README_AR.md">العربية 🇸🇦</a></strong>
</p>

---

</div>

## 📑 Table of Contents

- [📖 Overview](#-overview)
- [🛠️ Tech Stack & Ecosystem](#️-tech-stack--ecosystem)
- [🏗️ Distributed Architecture](#️-distributed-architecture)
- [🌟 Key Features](#-key-features)
- [📂 Repository Tree](#-repository-tree)
- [⚙️ Prerequisites](#️-prerequisites)
- [🚀 Quick Start (Docker Deployment)](#-quick-start-docker-deployment)
- [🌐 Public Ports & DNS Matrix](#-public-ports--dns-matrix)
- [📱 Client Setup & APK Distribution](#-client-setup--apk-distribution)
- [🛡️ Security & Reverse Engineering Hardening](#️-security--reverse-engineering-hardening)
- [👨‍💻 Author & Diagnostics](#-author--diagnostics)
- [📜 License & Disclaimer](#-license--disclaimer)

---

## 📖 Overview

**FreeFireServer** is a production-ready, distributed server emulator for **Free Fire (OB32 / 1.70.x & newer)**. Built from the ground up for high concurrency and competitive stability, it features a modular microservice architecture, zero-downtime rolling deploys, custom asset CDN delivery, Discord OAuth authentication, AES TCP notification gateways, and a high-throughput UDP realtime match engine written in Go.

---

## 🛠️ Tech Stack & Ecosystem

### 🖥️ Core Languages
<p align="left">
  <img src="https://skillicons.dev/icons?i=js,ts,go,python,lua,cpp,c,cs,bash,powershell" />
</p>

### ⚛️ Backend, Microservices & Databases
<p align="left">
  <img src="https://skillicons.dev/icons?i=nodejs,express,postgres,redis,mongodb,sqlite,graphql" />
</p>

### 🔧 DevOps, Edge & Cloud Infrastructure
<p align="left">
  <img src="https://skillicons.dev/icons?i=docker,nginx,linux,git,github,postman,vscode,cloudflare" />
</p>

---

## 🏗️ Distributed Architecture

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

- 🚀 **High-Throughput Match Engine (Go UDP):** Real-time combat replication, projectile physics, and tick synchronization with sub-millisecond precision.
- 🔐 **Dual Auth & Key Security:** Integrated Discord OAuth, access keys verification, rate limiting, and role-gated admin panels.
- 📦 **Enterprise Asset & CDN Pipeline:** Dedicated CDN routing delivering hot updates (`ABHotUpdates`), visual map cards, logos, and high-speed client downloads (`.xapk`).
- 🎮 **Comprehensive Game Modes:**
  - **Battle Royale Ranked & Classic** (Bermuda / Purgatory)
  - **Clash Squad Ranked & Classic**
  - **Lone Wolf 1v1 / 2v2**
  - **Training Grounds (Alpha Island)**
- 🛡️ **Anti-Tamper & Security:** Replay guard protection, packet checksum validation, token signing (HS256 JWT), and client signature MD5 enforcement.
- 🔄 **Automated CI/CD:** Continuous Integration & Delivery with GitHub Actions pushing to GitHub Container Registry (GHCR) and automated VPS deployment.

---

## 📂 Repository Tree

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
LIVE_DOMAIN=live.11-eleven.xyz
LOGIN_DOMAIN=login.11-eleven.xyz
MAIN_DOMAIN=main.11-eleven.xyz
CDN_DOMAIN=cdn.11-eleven.xyz
AUTH_LOGIN_DOMAIN=auth.11-eleven.xyz
AUTH_CONNECT_DOMAIN=connect.11-eleven.xyz

# CDN URL for game client
CDN_URL=https://cdn.11-eleven.xyz/live/ABHotUpdates/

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

## 📱 Client Setup & APK Distribution

1. Install **BlueStacks**, **LDPlayer**, or your preferred Android environment.
2. Download the client package directly from your server's CDN:
   ```text
   https://cdn.11-eleven.xyz/downloads/Euxiss%20Server%202022.xapk
   ```
3. To redirect a client build to your server, configure `localConfig.json` inside the game directory:
   ```json
   {
     "verAddr": "http://YOUR_SERVER_IP:19134/live/"
   }
   ```
4. Launch the game, sign in using your Web Auth account or Guest, and enjoy!

---

## 🛡️ Security & Reverse Engineering Hardening

<p align="left">
  <img src="https://img.shields.io/badge/Penetration_Testing-00F8B9?style=flat-square&logo=kalilinux&logoColor=000" />
  <img src="https://img.shields.io/badge/Reverse_Engineering-00F8B9?style=flat-square&logo=ghidra&logoColor=000" />
  <img src="https://img.shields.io/badge/Malware_Analysis-00F8B9?style=flat-square&logo=wireshark&logoColor=000" />
  <img src="https://img.shields.io/badge/Secure_Architecture-00F8B9?style=flat-square&logo=linux&logoColor=000" />
</p>

* **Protocol Analysis & Diagnostics:** Protobuf and AES protocol reverse engineering, inspecting game packets and handling custom opcode commands.
* **Network Defenses:** Hardened gateway against byte-replay attacks, rate-limiting auth endpoints, and isolation via private Docker bridge networks.

---

## 👨‍💻 Author & Diagnostics

<p align="center">
  <img src="https://github-readme-stats.vercel.app/api?username=euxiss&show_icons=true&theme=tokyonight&hide_border=true" height="165"/>
  <img src="https://github-readme-stats.vercel.app/api/top-langs/?username=euxiss&layout=compact&theme=tokyonight&hide_border=true" height="165"/>
</p>

<p align="center">
  <img src="https://github-readme-streak-stats.herokuapp.com/?user=euxiss&theme=tokyonight&hide_border=true" height="165"/>
</p>

<p align="center">
  <img src="https://github-profile-trophy.vercel.app/?username=euxiss&theme=tokyonight&no-frame=true&row=1&column=6" />
</p>

<p align="center">
  <a href="https://discord.com/users/455776700018458625" target="_blank"><img src="https://img.shields.io/badge/Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Discord"/></a>
  <a href="mailto:euxiss@gmail.com" target="_blank"><img src="https://img.shields.io/badge/Gmail-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Gmail"/></a>
  <a href="https://github.com/euxiss" target="_blank"><img src="https://img.shields.io/badge/GitHub-101010?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"/></a>
</p>

---

<p align="center">
  <img src="https://komarev.com/ghpvc/?username=euxiss&color=00f8b9&style=for-the-badge" alt="Profile Views"/>
</p>

---

## 📜 License & Disclaimer

This project is an independent community development and research initiative. It is not affiliated with, endorsed by, or associated with **Garena** or **Free Fire**. All trademarks, game assets, and intellectual property belong to their respective owners.
