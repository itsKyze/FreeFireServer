FROM node:24-slim
RUN apt-get update \
  && apt-get install -y --no-install-recommends docker.io \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY discord-bot/package.json ./
RUN npm install --omit=dev
COPY discord-bot/ ./
CMD ["node", "index.js"]
