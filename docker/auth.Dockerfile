# ==============================================================================
# Auth Server Dockerfile (Multi-Stage Build for Vite React TS + Node.js Backend)
# ==============================================================================

# (Frontend is now plain static HTML — no build step required)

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

# Install production-only dependencies
RUN npm ci --omit=dev

# Copy backend source code
COPY auth/shared/ ./shared/
COPY auth/connect-server/ ./connect-server/
COPY auth/login-server/ ./login-server/
COPY auth/scripts/ ./scripts/

# Copy the static HTML frontend
COPY auth/frontend/ ./frontend/

# Overridden per service in docker-compose (start:connect / start:login).
CMD ["npm", "run", "start:connect"]
