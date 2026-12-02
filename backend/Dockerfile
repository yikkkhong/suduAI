FROM node:24-slim

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

RUN mkdir -p /app/data

ENV NODE_ENV=production \
    PORT=3001 \
    DB_PATH=/app/data/notes.db

EXPOSE 3001

CMD ["node", "src/server.js"]
