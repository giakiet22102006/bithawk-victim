import type { RequestHandler } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { getCurrentUser } from '../middlewares/auth.middlewares.js';
import { listQuery, type DebtBody, type PaymentBody } from '../rules/requests/debt.request.js';
import { debtService } from '../services/debt.service.js';

type WithId = { id: string };

export const listDebts: RequestHandler = async (req, res) => {
  const { page, limit } = listQuery.parse(req.query);
  res.json(await debtService.list(getCurrentUser(res).id, page, limit));
};

export const createDebt: RequestHandler = async (req, res) => {
  const debt = await debtService.create(getCurrentUser(res).id, req.body as DebtBody);
  res.status(HTTP_STATUS.CREATED).json({ debt });
};

export const updateDebt: RequestHandler<WithId> = async (req, res) => {
  res.json({ debt: await debtService.update(getCurrentUser(res).id, req.params.id, req.body as DebtBody) });
};

export const deleteDebt: RequestHandler<WithId> = async (req, res) => {
  await debtService.delete(getCurrentUser(res).id, req.params.id);
  res.status(HTTP_STATUS.NO_CONTENT).end();
};

export const payDebt: RequestHandler<WithId> = async (req, res) => {
  const debt = await debtService.pay(getCurrentUser(res).id, req.params.id, req.body as PaymentBody);
  res.status(HTTP_STATUS.CREATED).json({ debt });
};
