import type { RequestHandler, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import type { PublicUser } from '../repositories/user.repository.js';
import { authService } from '../services/auth.service.js';
import { HttpError } from '../utils/errors.js';
import { sessionCookie } from '../utils/sessionCookie.js';

/** Lets only signed-in users through. Read them with `getCurrentUser`. */
export const requireUser: RequestHandler = async (req, res, next) => {
  const token = sessionCookie.read(req);
  const user = token && (await authService.getUser(token));
  if (!user) throw new HttpError(HTTP_STATUS.UNAUTHORIZED, 'Hãy đăng nhập để tiếp tục.');
  res.locals.user = user;
  next();
};

export const getCurrentUser = (res: Response) => res.locals.user as PublicUser;
