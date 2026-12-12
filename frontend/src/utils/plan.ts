import type { UserDebt } from '../types/debt';
import { isCleared, toPlanDebt } from './debts.ts';
import { simulateRepayment, type RepaymentStrategy } from './finance.ts';

/** A month pays a debt "extra" when it gets more than its minimum, allowing for rounding. */
export const isExtraPayment = (payment: number, debt: UserDebt) => payment > debt.minPayment + 1000;

/** The plan for the debts still open, with each one's place in the queue and its monthly payments. */
export function getRepaymentPlan(debts: UserDebt[], extraPerMonth: number, strategy: RepaymentStrategy) {
  const open = debts.filter((debt) => !isCleared(debt));
  const plan = simulateRepayment(open.map(toPlanDebt), extraPerMonth, strategy);
  return {
    ...plan,
    /** Cleared first comes first. A plan that never ends leaves some out. */
    order: plan.payoffs.map(({ index, month }) => ({
      debt: open[index],
      month,
      payments: plan.schedule.slice(0, month).map((row) => row[index]),
    })),
  };
}

export type RepaymentPlan = ReturnType<typeof getRepaymentPlan>;
