import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createNotesRouter } from './routes/notesRoutes.js';

/**
 * Build CORS configuration from a comma-separated CORS_ORIGIN setting.
 */
function buildCorsOptions(corsOrigin) {
  const baseOptions = {
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };

  if (!corsOrigin || corsOrigin.trim() === '' || corsOrigin.trim() === '*') {
    return { ...baseOptions, origin: true };
  }

  const allowedOrigins = corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    ...baseOptions,
    origin(origin, callback) {
      // Allow same-origin/non-browser tools (curl, healthchecks) with no Origin header.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error(`Origin ${origin} is not allowed by CORS`);
      corsError.status = 403;
      corsError.expose = true;
      return callback(corsError);
    },
  };
}

/**
 * Create and configure the Express application instance.
 */
export function createApp({ db, corsOrigin, serveStatic = false, staticDir } = {}) {
  const app = express();

  app.use(cors(buildCorsOptions(corsOrigin)));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/notes', createNotesRouter(db));

  if (serveStatic && staticDir && fs.existsSync(staticDir)) {
    app.use(express.static(staticDir));
    app.use((req, res, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(staticDir, 'index.html'));
      }
      return next();
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
