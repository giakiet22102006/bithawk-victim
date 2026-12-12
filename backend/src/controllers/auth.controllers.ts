import type { RequestHandler } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import type { LoginBody, RegisterBody } from '../rules/requests/auth.request.js';
import { authService, SESSION_MS } from '../services/auth.service.js';
import { sessionCookie } from '../utils/sessionCookie.js';

export const register: RequestHandler = async (req, res) => {
  const { user, token } = await authService.register(req.body as RegisterBody);
  sessionCookie.write(res, token, SESSION_MS);
  res.status(HTTP_STATUS.CREATED).json({ user });
};

export const login: RequestHandler = async (req, res) => {
  const { user, token } = await authService.login(req.body as LoginBody);
  sessionCookie.write(res, token, SESSION_MS);
  res.json({ user });
};

/** Guests get `{ user: null }` rather than a 401: every page asks this on load. */
export const me: RequestHandler = async (req, res) => {
  const token = sessionCookie.read(req);
  res.json({ user: token ? await authService.getUser(token) : null });
};

export const logout: RequestHandler = async (req, res) => {
  const token = sessionCookie.read(req);
  if (token) await authService.logout(token);
  sessionCookie.clear(res);
  res.status(HTTP_STATUS.NO_CONTENT).end();
};
