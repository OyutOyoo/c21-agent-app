import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Load server/.env (or a .env at the repo root), no matter which folder the command is run from.
const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envFile = [path.join(serverDir, '.env'), path.join(serverDir, '..', '.env')].find((p) => fs.existsSync(p));
if (envFile) dotenv.config({ path: envFile, quiet: true });

export const config = {
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/c21_agent',
  jwtSecret: process.env.JWT_SECRET || 'change-me-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  envFile,
};

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}
