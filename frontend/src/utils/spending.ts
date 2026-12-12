import { CATEGORY_NAMES } from '../constants/spending.ts';
import type { UserDebt } from '../types/debt';
import type { SpendingCategory, Transaction, WalletId } from '../types/spending';

export const isIncome = ({ category }: Transaction) => category === 'salary' || category === 'side';

export interface Month {
  /** YYYY-MM, the start of every date in it. */
  key: string;
  month: number;
  year: number;
}

/** The last `count` months, oldest first, ending with today's. */
export const getRecentMonths = (today: Date, count = 6): Month[] =>
  Array.from({ length: count }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - (count - 1 - index), 1);
    const month = date.getMonth() + 1;
    return { key: `${date.getFullYear()}-${String(month).padStart(2, '0')}`, month, year: date.getFullYear() };
  });

export const inMonth = (transactions: Transaction[], { key }: Month) =>
  transactions.filter(({ date }) => date.startsWith(key));

/** Debt payments come from the user's real debts, so this page and the debts page always agree. */
export const getDebtPayments = (debts: UserDebt[]): Transaction[] =>
  debts.flatMap((debt) =>
    debt.payments.map((payment) => ({
      id: payment.id,
      date: payment.paidOn,
      category: 'debt' as const,
      note: debt.name,
      amount: payment.amount,
      walletId: 'bank' as const,
      debtId: debt.id,
    })),
  );

const sum = (transactions: Transaction[]) => transactions.reduce((total, { amount }) => total + amount, 0);

export const getTotals = (transactions: Transaction[]) => ({
  income: sum(transactions.filter(isIncome)),
  /** Living costs, without debt payments. */
  spent: sum(transactions.filter((item) => !isIncome(item) && item.category !== 'debt')),
  debt: sum(transactions.filter(({ category }) => category === 'debt')),
});

export interface SpendingFilters {
  type: 'all' | 'out' | 'in';
  category?: SpendingCategory;
  walletId?: WalletId;
  query: string;
}

/** Every key is named, so merging this over other filters really clears them. */
export const NO_FILTERS: SpendingFilters = { type: 'all', category: undefined, walletId: undefined, query: '' };

/** Newest first. */
export function filterTransactions(transactions: Transaction[], { type, category, walletId, query }: SpendingFilters) {
  const needle = query.trim().toLowerCase();
  return transactions
    .filter(
      (item) =>
        (type === 'all' || isIncome(item) === (type === 'in')) &&
        (!category || item.category === category) &&
        (!walletId || item.walletId === walletId) &&
        (!needle || `${item.note} ${CATEGORY_NAMES[item.category]}`.toLowerCase().includes(needle)),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.amount - a.amount);
}

/** Expects the list newest first. */
export function groupByDay(transactions: Transaction[]) {
  const days: { date: string; items: Transaction[]; net: number }[] = [];
  for (const item of transactions) {
    let day = days.at(-1);
    if (day?.date !== item.date) days.push((day = { date: item.date, items: [], net: 0 }));
    day.items.push(item);
    day.net += isIncome(item) ? item.amount : -item.amount;
  }
  return days;
}

/**
 * Money out by category, largest first, against the month before. `untilDay` cuts the earlier month at the same day,
 * so an unfinished month is compared fairly.
 */
export function getBreakdown(current: Transaction[], previous: Transaction[], untilDay = 31) {
  const out = (list: Transaction[]) => list.filter((item) => !isIncome(item));
  const before = out(previous).filter(({ date }) => Number(date.slice(8)) <= untilDay);
  return (Object.keys(CATEGORY_NAMES) as SpendingCategory[])
    .map((category) => {
      const amount = sum(out(current).filter((item) => item.category === category));
      const last = sum(before.filter((item) => item.category === category));
      return { category, amount, change: last ? (amount - last) / last : undefined };
    })
    .filter(({ amount }) => amount > 0)
    .sort((a, b) => b.amount - a.amount);
}
