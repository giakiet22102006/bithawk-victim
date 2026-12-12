import { HTTP_STATUS } from '../constants/httpStatus.js';
import { debtRepository, type DebtData, type DebtRecord } from '../repositories/debt.repository.js';
import type { DebtBody, PaymentBody } from '../rules/requests/debt.request.js';
import { getAmountOwed } from '../utils/debtMath.js';
import { HttpError } from '../utils/errors.js';

/** Equals the largest page, so a client can always load every debt at once. */
const MAX_DEBTS = 100;

const toDateString = (date: Date) => date.toISOString().slice(0, 10);
const getLastPaidOn = (debt: DebtRecord) => debt.payments[0]?.paidOn ?? null;

const toResponse = (debt: DebtRecord) => ({
  ...debt,
  createdAt: toDateString(debt.createdAt),
  payments: debt.payments.map((payment) => ({ ...payment, paidOn: toDateString(payment.paidOn) })),
  /** What clears the debt today. */
  payoffAmount: getAmountOwed(debt, getLastPaidOn(debt), new Date()),
});

const toData = (body: DebtBody): DebtData => {
  const terms = body.type === 'LOAN' ? body : { ...body, isFlatRate: false, termMonths: null, upfrontFeeRate: 0 };
  /* A card can be charged above where it started. */
  return { ...terms, originalAmount: Math.max(body.originalAmount, body.balance) };
};

async function findOwn(userId: string, id: string) {
  const debt = await debtRepository.find(userId, id);
  if (!debt) throw new HttpError(HTTP_STATUS.NOT_FOUND, 'Không tìm thấy khoản nợ này.');
  return debt;
}

export const debtService = {
  async list(userId: string, page: number, limit: number) {
    const [debts, total] = await debtRepository.list(userId, page, limit);
    return { items: debts.map(toResponse), page, total };
  },

  async create(userId: string, body: DebtBody) {
    if ((await debtRepository.count(userId)) >= MAX_DEBTS) {
      throw new HttpError(HTTP_STATUS.CONFLICT, `Mỗi tài khoản lưu được tối đa ${MAX_DEBTS} khoản nợ.`);
    }
    return toResponse(await debtRepository.create(userId, toData(body)));
  },

  async update(userId: string, id: string, body: DebtBody) {
    await findOwn(userId, id);
    return toResponse(await debtRepository.update(id, toData(body)));
  },

  async delete(userId: string, id: string) {
    if (!(await debtRepository.delete(userId, id))) {
      throw new HttpError(HTTP_STATUS.NOT_FOUND, 'Không tìm thấy khoản nợ này.');
    }
  },

  async pay(userId: string, id: string, body: PaymentBody) {
    const debt = await findOwn(userId, id);
    const paidOn = new Date(body.paidOn);
    const owed = getAmountOwed(debt, getLastPaidOn(debt), paidOn);
    if (owed === 0) throw new HttpError(HTTP_STATUS.CONFLICT, 'Khoản này đã trả hết.');

    const amount = body.amount ?? owed;
    if (amount > owed) {
      const needed = owed.toLocaleString('vi-VN');
      throw new HttpError(HTTP_STATUS.CONFLICT, `Bạn chỉ cần trả ${needed} đ để hết khoản này.`);
    }

    const updated = await debtRepository.recordPayment(debt, owed - amount, { amount, paidOn });
    if (!updated) throw new HttpError(HTTP_STATUS.CONFLICT, 'Khoản nợ vừa thay đổi. Hãy thử lại.');
    return toResponse(updated);
  },
};
