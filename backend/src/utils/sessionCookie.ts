import type { CookieOptions, Request, Response } from 'express';
import { env } from '../configs/env.js';

const NAME = 'finsight_session';

/** Scripts cannot read it, and other sites cannot send it along with their own requests. */
const options: CookieOptions = { httpOnly: true, sameSite: 'lax', secure: env.IS_PRODUCTION, path: '/' };

export const sessionCookie = {
  read(req: Request) {
    const pair = req.headers.cookie?.split('; ').find((cookie) => cookie.startsWith(`${NAME}=`));
    return pair?.slice(NAME.length + 1);
  },
  write: (res: Response, token: string, maxAge: number) => res.cookie(NAME, token, { ...options, maxAge }),
  clear: (res: Response) => res.clearCookie(NAME, options),
};
