import { Router } from 'express';
import { updateSettings } from '../controllers/user.controllers.js';
import { requireUser } from '../middlewares/auth.middlewares.js';
import { settingsBody } from '../rules/requests/user.request.js';
import { validate } from '../utils/validation.js';

export const userRouter = Router();
userRouter.patch('/me', requireUser, validate(settingsBody), updateSettings);
