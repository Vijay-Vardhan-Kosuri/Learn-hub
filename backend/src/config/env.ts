import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://learnhub:learnhub_password@localhost:5432/learnhub_db?schema=public',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'learnhub-dev-secret-change-before-production-32chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'learnhub_token',
  storageProvider: (process.env.STORAGE_PROVIDER || 'local') as 'local' | 's3',
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads'),
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB || 50),
};

if (env.nodeEnv === 'production' && (!env.jwtSecret || env.jwtSecret.length < 32)) {
  throw new Error('JWT_SECRET must be configured with at least 32 characters in production.');
}
