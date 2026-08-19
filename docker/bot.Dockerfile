FROM node:24-slim
WORKDIR /app
COPY discord-bot/package.json discord-bot/package-lock.json* ./
RUN npm ci --omit=dev
COPY discord-bot/ ./
CMD ["node", "index.js"]
