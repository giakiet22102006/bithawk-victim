import 'dotenv/config';
import path from 'node:path';

const isProduction = process.env.NODE_ENV === 'production';

export const env = {
  IS_PRODUCTION: isProduction,
  PORT: Number(process.env.PORT ?? 4000),
  /* In production only this machine may connect: the public reaches it through a tunnel or a proxy. */
  HOST: process.env.HOST ?? (isProduction ? '127.0.0.1' : undefined),
  /* The built site and its API share one address in production, so no other site needs access. */
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? (isProduction ? false : '*'),
  WEB_DIR: path.resolve(import.meta.dirname, '../../../frontend/dist'),
  AI_URL: process.env.AI_URL ?? 'http://localhost:8000',
  DATABASE_URL: process.env.DATABASE_URL ?? 'mysql://root:bithawk@localhost:3306/bithawk_victim',
};
