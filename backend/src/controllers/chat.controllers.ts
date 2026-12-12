import type { RequestHandler } from 'express';
import { getCurrentUser } from '../middlewares/auth.middlewares.js';
import type { ChatBody } from '../rules/requests/chat.request.js';
import { chatService } from '../services/chat.service.js';

export const chat: RequestHandler = async (req, res) => {
  const { message, shieldEnabled } = req.body as ChatBody;
  res.json(await chatService.reply(getCurrentUser(res), message, shieldEnabled));
};
