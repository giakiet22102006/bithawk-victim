import type { RequestHandler } from 'express';
import { getCurrentUser } from '../middlewares/auth.middlewares.js';
import type { SettingsBody } from '../rules/requests/user.request.js';
import { userService } from '../services/user.service.js';

export const updateSettings: RequestHandler = async (req, res) => {
  res.json({ user: await userService.updateSettings(getCurrentUser(res).id, req.body as SettingsBody) });
};
