import 'dotenv/config';

export const env = {
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  PORT: Number(process.env.PORT ?? 4000),
  AI_URL: process.env.AI_URL ?? 'http://localhost:8000',
  DATABASE_URL: process.env.DATABASE_URL ?? 'mysql://root:bithawk@localhost:3306/bithawk_victim',
};
