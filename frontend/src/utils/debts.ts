import type { UserDebt } from '@/types/debt';
import { countDays, parseDate } from './date.ts';
import { calcDebtRates, MAX_MONTHS, simulateRepayment, type Debt } from './finance.ts';

export const isCleared = (debt: UserDebt) => debt.balance <= 0;

const isSameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

export const getPaidThisMonth = (debt: UserDebt, today: Date) =>
  debt.payments
    .filter(({ paidOn }) => isSameMonth(parseDate(paidOn), today))
    .reduce((sum, { amount }) => sum + amount, 0);

/** The due day in a month, moved back when the month is shorter. */
function getDueDate(dueDay: number, year: number, month: number) {
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(dueDay, lastDay));
}

/** The next payment: next month's once this month is paid, and a past date when it is overdue. */
export function getDue(debt: UserDebt, today: Date) {
  const isPaid = getPaidThisMonth(debt, today) > 0;
  const thisMonth = getDueDate(debt.dueDay, today.getFullYear(), today.getMonth());
  /* A debt entered after its due day was most likely paid already, so do not greet the user with "overdue". */
  const wasAddedTooLate = countDays(thisMonth, parseDate(debt.createdAt)) > 0;
  const date =
    isPaid || wasAddedTooLate ? getDueDate(debt.dueDay, today.getFullYear(), today.getMonth() + 1) : thisMonth;
  return { date, daysLeft: countDays(today, date), isPaid };
}

/** Interest really follows the declining-balance rate, not the advertised one. */
const getYearlyRate = (debt: UserDebt) => calcDebtRates(debt).decliningBalanceAnnualRate;
export const getMonthlyInterest = (debt: UserDebt) => (debt.balance * getYearlyRate(debt)) / 1200;

export const toPlanDebt = (debt: UserDebt): Debt => ({
  name: debt.name,
  balance: debt.balance,
  annualRate: getYearlyRate(debt),
  minPayment: debt.minPayment,
});

export const neverEnds = (plan: { months: number }) => plan.months >= MAX_MONTHS;

/** Both futures of the user's debts: as planned, and paying only the minimums. */
export function getPlans(debts: UserDebt[], extraPayment: number) {
  const planDebts = debts.filter((debt) => !isCleared(debt)).map(toPlanDebt);
  return {
    plan: simulateRepayment(planDebts, extraPayment, 'avalanche'),
    minimum: simulateRepayment(planDebts, 0, 'minimum'),
  };
}

const maxBy = (debts: UserDebt[], getValue: (debt: UserDebt) => number) =>
  debts.reduce<UserDebt | undefined>((top, debt) => (!top || getValue(debt) > getValue(top) ? debt : top), undefined);

/** Where extra money saves the most interest. */
export const getPriorityDebt = (debts: UserDebt[]) =>
  maxBy(
    debts.filter((debt) => !isCleared(debt)),
    getYearlyRate,
  );

export const getCostliestDebt = (debts: UserDebt[]) => maxBy(debts, getMonthlyInterest);

const sum = (debts: UserDebt[], getValue: (debt: UserDebt) => number) =>
  debts.reduce((total, debt) => total + getValue(debt), 0);

export const getTotalBalance = (debts: UserDebt[]) => sum(debts, ({ balance }) => balance);
export const getTotalInterest = (debts: UserDebt[]) => sum(debts, getMonthlyInterest);
export const getTotalMinimum = (debts: UserDebt[]) =>
  sum(
    debts.filter((debt) => !isCleared(debt)),
    ({ minPayment }) => minPayment,
  );

/** Share of everything ever borrowed that is paid back, 0-1. */
export const getProgress = (debts: UserDebt[]) =>
  1 -
  getTotalBalance(debts) /
    Math.max(
      1,
      sum(debts, ({ originalAmount }) => originalAmount),
    );

/** What the plan asks for on one debt this month: its minimum, plus the extra money if it has priority. */
export function getPlannedPayment(debt: UserDebt, debts: UserDebt[], extraPayment: number) {
  const minimum = Math.min(debt.minPayment, debt.payoffAmount);
  const extra = debt === getPriorityDebt(debts) ? Math.min(extraPayment, debt.payoffAmount - minimum) : 0;
  return { amount: minimum + extra, extra };
}

export interface MonthItem {
  debt: UserDebt;
  due: ReturnType<typeof getDue>;
  /** What was paid this month, or what the plan asks for. */
  amount: number;
  /** Part of `amount` that comes from the extra payment. */
  extra: number;
}

/** This month's to-do list: what is left to pay first, soonest first. Debts first due next month are not on it. */
export function getMonthItems(debts: UserDebt[], extraPayment: number, today: Date): MonthItem[] {
  return debts
    .map((debt) => {
      const due = getDue(debt, today);
      const payment = due.isPaid
        ? { amount: getPaidThisMonth(debt, today), extra: 0 }
        : getPlannedPayment(debt, debts, extraPayment);
      return { debt, due, ...payment };
    })
    .filter(({ debt, due }) => due.isPaid || (!isCleared(debt) && (due.daysLeft < 0 || isSameMonth(due.date, today))))
    .sort((a, b) => Number(a.due.isPaid) - Number(b.due.isPaid) || a.due.daysLeft - b.due.daysLeft);
}
