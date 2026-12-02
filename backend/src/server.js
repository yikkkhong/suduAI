import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { createDatabase, resolveDbPath } from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3001;
const DB_PATH = resolveDbPath(process.env.DB_PATH);
const CORS_ORIGIN = process.env.CORS_ORIGIN;
const SERVE_STATIC = process.env.SERVE_STATIC === 'true';
const STATIC_DIR = path.resolve(__dirname, '../../frontend/dist');

const db = createDatabase(DB_PATH);
const app = createApp({
  db,
  corsOrigin: CORS_ORIGIN,
  serveStatic: SERVE_STATIC,
  staticDir: STATIC_DIR,
});

const server = app.listen(PORT, () => {
  console.log(`Folio Notes API listening on http://localhost:${PORT}`);
  console.log(`SQLite database initialized at ${DB_PATH}`);
});

function shutdown(signal) {
  console.log(`Received ${signal}. Closing HTTP server and SQLite connection...`);
  server.close(() => {
    try {
      db.close();
    } finally {
      process.exit(0);
    }
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
