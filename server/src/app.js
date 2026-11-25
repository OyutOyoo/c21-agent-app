import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { requireAuth } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/error.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import propertyRoutes from './routes/properties.js';
import clientRoutes from './routes/clients.js';
import showingRoutes from './routes/showings.js';
import dealRoutes from './routes/deals.js';
import dashboardRoutes from './routes/dashboard.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRoutes);
  app.use('/api/users', requireAuth, userRoutes);
  app.use('/api/properties', requireAuth, propertyRoutes);
  app.use('/api/clients', requireAuth, clientRoutes);
  app.use('/api/showings', requireAuth, showingRoutes);
  app.use('/api/deals', requireAuth, dealRoutes);
  app.use('/api/dashboard', requireAuth, dashboardRoutes);
  app.use('/api', notFound);

  // Serve the built React client in production.
  const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
