import 'dotenv/config';
import path from 'node:path';

const isProduction = process.env.NODE_ENV === 'production';

export const env = {
  IS_PRODUCTION: isProduction,
  PORT: Number(process.env.PORT ?? 4001),
  /* In production only this machine may connect: the public reaches it through a tunnel or a proxy. */
  HOST: process.env.HOST ?? (isProduction ? '127.0.0.1' : undefined),
  /* Explicit dev origin so browsers accept HttpOnly session cookies across ports; disabled in single-origin prod. */
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? (isProduction ? false : 'http://localhost:5174'),
  WEB_DIR: path.resolve(import.meta.dirname, '../../../frontend/dist'),
  AI_URL: process.env.AI_URL ?? 'http://localhost:8001',
  DATABASE_URL: process.env.DATABASE_URL ?? 'mysql://root:bithawk@localhost:3307/bithawk_victim',
  BITHAWK_URL: (process.env.BITHAWK_URL ?? '').trim().replace(/\/+$/, ''),
  BITHAWK_API_KEY: (process.env.BITHAWK_API_KEY ?? '').trim(),
};
