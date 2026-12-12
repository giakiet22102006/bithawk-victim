import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';
import { env } from './env.js';

const url = new URL(env.DATABASE_URL);
/* Without TLS, MySQL 8.4 only accepts a first login after a restart if the driver may ask for its public key.
   Production should connect over TLS instead. */
if (!env.IS_PRODUCTION) url.searchParams.set('allowPublicKeyRetrieval', 'true');

const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url.toString()) });

export default prisma;
