import type { RequestHandler } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { HttpError } from '../utils/errors.js';

/** At most `max` requests per client in each window. Counts live in memory, so they are per server process. */
export function rateLimit({ windowMs, max }: { windowMs: number; max: number }): RequestHandler {
  const counts = new Map<string, number>();
  setInterval(() => counts.clear(), windowMs).unref();

  return (req, _res, next) => {
    const client = req.ip ?? 'unknown';
    const count = (counts.get(client) ?? 0) + 1;
    counts.set(client, count);
    if (count > max) throw new HttpError(HTTP_STATUS.TOO_MANY_REQUESTS, 'Bạn thử quá nhiều lần. Hãy đợi một phút.');
    next();
  };
}
