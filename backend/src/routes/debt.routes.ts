import { Router } from 'express';
import { createDebt, deleteDebt, listDebts, payDebt, updateDebt } from '../controllers/debt.controllers.js';
import { requireUser } from '../middlewares/auth.middlewares.js';
import { debtBody, paymentBody } from '../rules/requests/debt.request.js';
import { validate } from '../utils/validation.js';

export const debtRouter = Router();
debtRouter.use(requireUser);
debtRouter.get('/', listDebts);
debtRouter.post('/', validate(debtBody), createDebt);
debtRouter.put('/:id', validate(debtBody), updateDebt);
debtRouter.delete('/:id', deleteDebt);
debtRouter.post('/:id/payments', validate(paymentBody), payDebt);
