import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './configs/env.js';
import { HTTP_STATUS } from './constants/httpStatus.js';
import { errorHandler } from './middlewares/error.middlewares.js';
import { serveWeb } from './middlewares/web.middlewares.js';
import { rootRouter } from './routes/root.routes.js';
import { HttpError } from './utils/errors.js';

/** The server without the listening, so tests can run it too. Pass `webDir` to serve the built frontend. */
export function createApp({ webDir }: { webDir?: string } = {}) {
  const app = express();
  /* A tunnel or proxy on this machine passes each visitor's address on. Without this they all look like one, and
     share one rate limit. */
  app.set('trust proxy', 'loopback');
  const corsOptions = {
    origin: env.CORS_ORIGIN,
    /* Browsers forbid credentials with wildcard origin, so only enable cookies when origin is explicit. */
    credentials: Boolean(env.CORS_ORIGIN && env.CORS_ORIGIN !== '*'),
  };
  app.use(compression(), helmet(), cors(corsOptions), express.json());
  app.use('/api/v1', rootRouter);
  app.use('/api', () => {
    throw new HttpError(HTTP_STATUS.NOT_FOUND, 'Không tìm thấy.');
  });
  if (webDir) app.use(serveWeb(webDir));
  app.use(errorHandler);
  return app;
}
