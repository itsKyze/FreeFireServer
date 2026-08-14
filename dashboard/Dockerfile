FROM node:20-alpine

WORKDIR /app

# Install docker CLI & bash inside container so dashboard can execute docker commands
RUN apk add --no-cache docker-cli bash

COPY package.json ./
RUN npm install --production

COPY server.js ./
COPY public ./public

EXPOSE 8080

CMD ["node", "server.js"]
