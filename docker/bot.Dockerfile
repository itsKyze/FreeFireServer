FROM node:24-slim
WORKDIR /app
COPY discord-bot/package.json ./
RUN npm install --omit=dev
COPY discord-bot/ ./
CMD ["node", "index.js"]
