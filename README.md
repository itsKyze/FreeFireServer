# FreeFireServer - Full Setup & Deployment Guide

🌐 **Language / اللغة:** **[English 🇬🇧](README.md)** | **[العربية 🇸🇦](README_AR.md)**

---

> A microservices-based **Free Fire** server emulator built for development, testing, and production deployment.

---

## 📑 Table of Contents

1. [Important Security Warnings](#-important-security-warnings)
2. [Prerequisites](#-prerequisites)
3. [Project Structure](#-project-structure)
4. [Initial Setup](#-initial-setup)
5. [Quick Start (Docker Compose)](#-quick-start-docker-compose)
6. [Ports & Services](#-ports--services)
7. [Environment Configuration (`.env`)](#-environment-configuration-env)
8. [Automated Deployment (Production & CI/CD)](#-automated-deployment-production--cicd)
9. [Client APK Configuration](#-client-apk-configuration)
10. [Troubleshooting](#-troubleshooting)

---

## ⚠️ Important Security Warnings

**Read this section carefully before running:**

- **Never share your `root` password, SSH private keys, or `.env` file contents.**
- **Never commit `.env` to Git.** (It is excluded in `.gitignore` by default.)
- Change all default secrets before public deployment:
  - `MATCH_JWT_SECRET`
  - `POSTGRES_PASSWORD`
  - `APP_SECRET`
  - `OAUTH_STATE_SECRET`
  - All database passwords.
- Use a non-root user when running the server in production environments.
- Close unused ports in your server firewall.
- If using Discord OAuth, store `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` in `.env` only.

---

## 📋 Prerequisites

| Component | Required Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | >= 16 (Recommended >= 20) | Game server & authentication services |
| **npm** | Bundled with Node.js | Package management |
| **Go** | >= 1.21 | Realtime UDP Match Server (`match-server`) |
| **PostgreSQL** | 14+ | Relational database (Optional for standalone mode) |
| **Redis** | 7+ | Event Bus & Matchmaker leader election (Optional) |

> **Note:** The core game server can run without PostgreSQL and Redis using local SQLite and the Connect Stub.

---

## 🏗️ Project Structure

```text
FreeFireServer/
├── auth/                   # Auth services (Connect + Login) - Discord OAuth integrated
├── config/                 # Configuration files (default.js, items.json)
├── data/                   # Local SQLite database storage
├── docker/                 # Service Dockerfiles
├── docs/                   # Additional documentation
├── match-server/           # Realtime UDP match server written in Go
├── migrations/             # Database migrations
├── protocol/               # Protocol definitions & CSV data
├── scripts/                # Utility scripts (connect_stub.js, etc.)
├── src/                    # Core server codebase
│   ├── apps/               # Express applications (live, login, main)
│   ├── db/                 # Database access layer
│   ├── handlers/           # Game command handlers
│   ├── servers/            # Server entry points
│   ├── tcp/                # TCP Gateway & Matchmaker
│   └── ...
└── docker-compose.yml      # Complete Docker orchestration manifest
```

---

## 🔧 Initial Setup

### 1. Install Dependencies

```bash
# In the project root directory
npm install

# In the auth service directory
(cd auth && npm install)
```

### 2. Configure Environment (`.env`)

Copy `.env.example` to `.env` and adjust the variables for your environment:

```bash
cp .env.example .env
```

> **Never commit `.env` to Git repositories.**

Key environment variables to configure:

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `DEFAULT_REGION` | Default server region | `ME` (Middle East) |
| `TCP_PUBLIC_HOST` | Public IP for TCP Gateway | `YOUR_SERVER_IP` |
| `MATCH_PUBLIC_HOST` | Public IP for UDP Match Server | `YOUR_SERVER_IP` |
| `REALTIME_HOST` | Public IP for sync channel | `YOUR_SERVER_IP` |
| `DATABASE_URL` | PostgreSQL connection URL | `postgres://user:password@localhost:5432/dbname` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `MATCH_JWT_SECRET` | Match prepare token HMAC secret | Long random secure string |

### 3. Build Match Server

```bash
cd match-server
go build -o match-server .
```

---

## 🚀 Quick Start (Docker Compose)

### Launch the Server

```bash
# Start all server microservices in background
docker compose up -d
```

### Monitor Logs

```bash
# View live logs across all containers
docker compose logs -f
```

### Stop the Server

```bash
# Gracefully shutdown containers
docker compose down
```

---

## 🌐 Ports & Services

| Service | Port | Protocol | Description |
| :--- | :--- | :--- | :--- |
| **LIVE Server** | `19134` | TCP/HTTP | Version handshake & `/live/ver.php` |
| **LOGIN Server** | `19132` | TCP/HTTP | Account authentication & registration |
| **MAIN Server** | `19133` | TCP/HTTP | Main game API endpoints & lobby logic |
| **TCP Gateway** | `8084` / `10300` | TCP | Persistent AES notification channel |
| **MATCH Server** | `10100` | UDP | Realtime match server |
| **CONNECT Auth Stub** | `5000` | TCP/HTTP | OAuth / Guest authentication stub |
| **AUTH Login** | `25565` | TCP/HTTP | Full authentication backend (Optional) |

### Health Check URLs

After launching, verify the server status using these endpoints:

```text
http://YOUR_SERVER_IP:19134/live/ver.php
http://YOUR_SERVER_IP:5000/oauth/guest/register
```

---

## 🐳 Automated Deployment (Production & CI/CD)

### 📌 General Production Setup
* **Server Region**: Middle East (`ME`)
* **Deployment Directory on VPS**: `/opt/FreeFireServer`

---

### 🔄 GitHub Actions CI/CD Pipeline

The repository includes automated CI/CD deployment via GitHub Actions (`.github/workflows/deploy.yml`) on every push to the `main` branch.

#### Required Repository Secrets (`Settings -> Secrets and variables -> Actions`):
1. **`VPS_HOST`**: Your server public IP address (`YOUR_SERVER_IP`)
2. **`VPS_USER`**: Your SSH username (e.g., `root`)
3. **`VPS_SSH_KEY`**: Private SSH key generated on your VPS (`cat ~/.ssh/id_ed25519`)

#### Automated Workflow Steps:
1. GitHub Actions builds updated Docker images.
2. Connects securely via SSH to `/opt/FreeFireServer`.
3. Pulls new images (`docker compose pull`) and performs rolling updates without downtime.

---

### 🐳 Manual Docker Commands

If managing the server manually on your VPS:

```bash
# Navigate to project directory
cd /opt/FreeFireServer

# Start stack
docker compose up -d

# Check status
docker compose ps

# View logs
docker compose logs -f
```

---

## 📱 Client APK Configuration

To point your Free Fire client APK to your server, modify `localConfig.json` inside the APK assets:

```json
{
  "verAddr": "http://YOUR_SERVER_IP:19134/live/"
}
```

> Replace `YOUR_SERVER_IP` with your actual server IP.

### Emulator Testing Steps

1. Launch your Android Emulator (**LDPlayer**, **BlueStacks**, etc.).
2. Install the modified Free Fire APK containing your `localConfig.json`.
3. Open the game and verify login and match connectivity.

---

## 🛡️ Firewall Configuration

Ensure the following ports are open in your server firewall:

```text
19134/tcp   # LIVE
19132/tcp   # LOGIN
19133/tcp   # MAIN
8084/tcp    # TCP Gateway
5000/tcp    # CONNECT Auth
10100/udp   # MATCH Server
25565/tcp   # AUTH Login (Optional)
```

On Ubuntu using `ufw`:

```bash
sudo ufw allow 19134,19132,19133,8084,5000,25565/tcp
sudo ufw allow 10100/udp
sudo ufw reload
```

---

## 🐛 Troubleshooting

### 1. Port Conflict (`EADDRINUSE`)

**Cause:** A service is already occupying the port.  
**Solution:** Stop old containers or process:

```bash
fuser -k 19134/tcp
```

### 2. Settlement Container Exits Immediately

**Cause:** Requires a valid PostgreSQL `DATABASE_URL`.  
**Solution:** Configure PostgreSQL in `.env` or leave `DATABASE_URL` empty for local SQLite mode.

### 3. Matchmaker Container Exits Immediately

**Cause:** Requires a valid `REDIS_URL`.  
**Solution:** Configure Redis in `.env` or leave `REDIS_URL` empty for local mode.

### 4. Client Fails to Connect

Verify:
- `verAddr` in `localConfig.json` points to `http://YOUR_SERVER_IP:19134/live/`.
- Required TCP/UDP ports are open on your cloud provider firewall (Security Groups).

---

## 📚 Additional Documentation

- `docs/deploy.md` - Production deployment details.
- `match-server/README.md` - Realtime UDP match server specs.
- `protocol/TCP_PROTOCOL.md` - Persistent TCP notification protocol.
- `protocol/UDP_MATCH_PROTOCOL.md` - UDP game loop protocol.
