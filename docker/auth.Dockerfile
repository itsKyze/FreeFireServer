# ==============================================================================
# Auth Server Dockerfile (Multi-Stage Build for Vite React TS + Node.js Backend)
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Build the Vite + React + TypeScript Frontend
# ------------------------------------------------------------------------------
FROM node:20-slim AS frontend-builder
WORKDIR /app/frontend

COPY auth/frontend/package*.json ./
RUN npm ci

COPY auth/frontend/ ./
RUN npm run build

# ------------------------------------------------------------------------------
# Stage 2: Production Server Runtime (Connect-Server & Login-Server)
# ------------------------------------------------------------------------------
FROM node:20-slim
WORKDIR /app
ENV NODE_ENV=production

# Copy workspace package definitions for dependency resolution
COPY auth/package*.json ./
COPY auth/shared/package*.json ./shared/
COPY auth/connect-server/package*.json ./connect-server/
COPY auth/login-server/package*.json ./login-server/
COPY auth/frontend/package*.json ./frontend/

# Install production-only dependencies
RUN npm ci --omit=dev

# Copy backend source code
COPY auth/shared/ ./shared/
COPY auth/connect-server/ ./connect-server/
COPY auth/login-server/ ./login-server/
COPY auth/scripts/ ./scripts/

# Copy the compiled Vite frontend production bundle from Stage 1
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist
COPY auth/frontend/public ./frontend/public

# Overridden per service in docker-compose (start:connect / start:login).
CMD ["npm", "run", "start:connect"]
