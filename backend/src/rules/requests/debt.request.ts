import { z } from 'zod';

const amount = z.number().positive().max(1e12).transform(Math.round);

const common = {
  name: z.string().trim().min(1).max(100),
  lender: z.string().trim().max(100).default(''),
  originalAmount: amount,
  /** Zero when an edited debt is already cleared. */
  balance: z.number().min(0).max(1e12).transform(Math.round),
  annualRate: z.number().min(0).max(200),
  minPayment: amount,
  dueDay: z.int().min(1).max(31),
};

export const debtBody = z.discriminatedUnion('type', [
  z.object({
    ...common,
    type: z.literal('LOAN'),
    isFlatRate: z.boolean(),
    termMonths: z.int().min(1).max(360),
    upfrontFeeRate: z.number().min(0).max(20).default(0),
  }),
  z.object({ ...common, type: z.enum(['CREDIT_CARD', 'PAY_LATER', 'OTHER']) }),
]);
export type DebtBody = z.infer<typeof debtBody>;

/** One day of slack, because the user's calendar may be ahead of the server's. */
const isNotInFuture = (date: string) => Date.parse(date) <= Date.now() + 24 * 60 * 60 * 1000;

/** Without an amount the payment clears the debt, to the last dong. */
export const paymentBody = z.object({
  amount: amount.optional(),
  paidOn: z.iso.date().refine(isNotInFuture),
});
export type PaymentBody = z.infer<typeof paymentBody>;

export const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
