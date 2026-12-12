import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { chatRouter } from './chat.routes.js';
import { debtRouter } from './debt.routes.js';
import { userRouter } from './user.routes.js';

export const rootRouter = Router();
rootRouter.get('/health', (_req, res) => void res.json({ ok: true }));
rootRouter.use('/auth', authRouter);
rootRouter.use('/users', userRouter);
rootRouter.use('/debts', debtRouter);
rootRouter.use('/chat', chatRouter);
