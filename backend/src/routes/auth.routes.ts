import { Router } from 'express';
import { login, logout, me, register } from '../controllers/auth.controllers.js';
import { rateLimit } from '../middlewares/rateLimit.middlewares.js';
import { loginBody, registerBody } from '../rules/requests/auth.request.js';
import { validate } from '../utils/validation.js';

/** Slows down password guessing. */
const limitAttempts = rateLimit({ windowMs: 60_000, max: 20 });

export const authRouter = Router();
authRouter.post('/register', limitAttempts, validate(registerBody), register);
authRouter.post('/login', limitAttempts, validate(loginBody), login);
authRouter.get('/me', me);
authRouter.post('/logout', logout);
