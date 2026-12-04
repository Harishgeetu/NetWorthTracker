import dotenv from 'dotenv';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const devEphemeralJwtSecret =
  process.env.NODE_ENV !== 'production' ? crypto.randomBytes(32).toString('hex') : '';

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wealthflow',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  jwtSecret: process.env.JWT_SECRET || devEphemeralJwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
  activeWindowMinutes: Number(process.env.ACTIVE_WINDOW_MINUTES) || 5,
  seedDemoUsers: (process.env.SEED_DEMO_USERS || 'false').toLowerCase() === 'true',
  defaultAdmin: {
    name: process.env.DEFAULT_ADMIN_NAME || 'Administrator',
    email: (process.env.DEFAULT_ADMIN_EMAIL || '').toLowerCase().trim(),
    password: process.env.DEFAULT_ADMIN_PASSWORD || '',
  },
  defaultUser: {
    name: process.env.DEFAULT_USER_NAME || 'Standard User',
    email: (process.env.DEFAULT_USER_EMAIL || '').toLowerCase().trim(),
    password: process.env.DEFAULT_USER_PASSWORD || '',
  },
};

if (!env.jwtSecret) {
  throw new Error('JWT_SECRET must be set in production environment.');
}
