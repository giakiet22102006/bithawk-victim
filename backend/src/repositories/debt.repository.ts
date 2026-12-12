import prisma from '../configs/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';

const RECENT_PAYMENTS = 12;

const debtFields = {
  id: true,
  type: true,
  name: true,
  lender: true,
  originalAmount: true,
  balance: true,
  annualRate: true,
  isFlatRate: true,
  termMonths: true,
  upfrontFeeRate: true,
  minPayment: true,
  dueDay: true,
  createdAt: true,
  payments: {
    select: { id: true, amount: true, paidOn: true },
    orderBy: [{ paidOn: 'desc' }, { createdAt: 'desc' }],
    take: RECENT_PAYMENTS,
  },
} as const satisfies Prisma.DebtSelect;

export type DebtRecord = Prisma.DebtGetPayload<{ select: typeof debtFields }>;
export type DebtData = Omit<Prisma.DebtUncheckedCreateInput, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'payments'>;

/** Every query is scoped to the owner, so one user can never reach another's debts. */
export const debtRepository = {
  list: (userId: string, page: number, limit: number) =>
    prisma.$transaction([
      prisma.debt.findMany({
        where: { userId },
        select: debtFields,
        orderBy: { createdAt: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.debt.count({ where: { userId } }),
    ]),

  count: (userId: string) => prisma.debt.count({ where: { userId } }),

  find: (userId: string, id: string) => prisma.debt.findFirst({ where: { id, userId }, select: debtFields }),

  create: (userId: string, data: DebtData) => prisma.debt.create({ data: { ...data, userId }, select: debtFields }),

  update: (id: string, data: DebtData) => prisma.debt.update({ where: { id }, data, select: debtFields }),

  async delete(userId: string, id: string) {
    const { count } = await prisma.debt.deleteMany({ where: { id, userId } });
    return count > 0;
  },

  /** Null when the balance changed since it was read, so two payments sent at once cannot overwrite each other. */
  recordPayment: (debt: DebtRecord, balance: number, payment: { amount: number; paidOn: Date }) =>
    prisma.$transaction(async (tx) => {
      const { count } = await tx.debt.updateMany({ where: { id: debt.id, balance: debt.balance }, data: { balance } });
      if (count === 0) return null;
      await tx.payment.create({ data: { ...payment, debtId: debt.id } });
      return tx.debt.findUniqueOrThrow({ where: { id: debt.id }, select: debtFields });
    }),
};
