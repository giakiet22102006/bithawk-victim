import { existsSync } from 'node:fs';
import path from 'node:path';
import { createApp } from './app.js';
import { env } from './configs/env.js';

const webDir = env.IS_PRODUCTION ? env.WEB_DIR : undefined;
if (webDir && !existsSync(path.join(webDir, 'index.html'))) throw new Error('Build the frontend first: npm run build');

createApp({ webDir }).listen(env.PORT, env.HOST as string, (error) => {
  /* Express calls this for a failure too, such as the port being taken. */
  if (error) throw error;
  console.log(`backend :${env.PORT}`);
});
