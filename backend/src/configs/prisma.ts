import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';
import { env } from './env.js';

const url = new URL(env.DATABASE_URL);
/* Without TLS, MySQL 8.4 only accepts a first login after a restart if the driver may ask for its public key.
   That is safe while the database is on this machine; a remote one should be reached over TLS instead. */
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
if (!env.IS_PRODUCTION || isLocal) url.searchParams.set('allowPublicKeyRetrieval', 'true');

const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url.toString()) });

export default prisma;
