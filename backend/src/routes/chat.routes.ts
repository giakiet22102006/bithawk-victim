import { Router } from 'express';
import { chat } from '../controllers/chat.controllers.js';
import { requireUser } from '../middlewares/auth.middlewares.js';
import { rateLimit } from '../middlewares/rateLimit.middlewares.js';
import { chatBody } from '../rules/requests/chat.request.js';
import { validate } from '../utils/validation.js';

/** Each call reaches the AI model, so it is for signed-in people and not without end. */
const limitMessages = rateLimit({ windowMs: 60_000, max: 20 });

export const chatRouter = Router();
chatRouter.post('/', limitMessages, requireUser, validate(chatBody), chat);
