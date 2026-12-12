import { CreditCard, Landmark, Smartphone, type LucideIcon } from 'lucide-react';
import { calcMonthlyInterest, simulateRepayment, type Debt } from '@/utils/finance';

/** One illustrative person, reused by every demo on the landing page so the numbers agree. */
export const SAMPLE_INCOME = 18_000_000;

export const SAMPLE_DEBTS: (Debt & { dueDay: number; icon: LucideIcon })[] = [
  { name: 'Thẻ tín dụng', balance: 30_000_000, annualRate: 34, minPayment: 1_500_000, dueDay: 15, icon: CreditCard },
  { name: 'Vay tiêu dùng', balance: 45_000_000, annualRate: 24, minPayment: 2_000_000, dueDay: 20, icon: Landmark },
  { name: 'Ví trả sau', balance: 8_000_000, annualRate: 18, minPayment: 800_000, dueDay: 5, icon: Smartphone },
];

export const SAMPLE_REPAYMENT = SAMPLE_DEBTS.reduce((sum, debt) => sum + debt.minPayment, 0);
export const SAMPLE_INTEREST = SAMPLE_DEBTS.reduce((sum, debt) => sum + calcMonthlyInterest(debt), 0);
export const SAMPLE_COSTLIEST_DEBT = SAMPLE_DEBTS.reduce((top, debt) =>
  calcMonthlyInterest(debt) > calcMonthlyInterest(top) ? debt : top,
);

/** The plan shown across the page: one extra million a month, highest interest first. */
export const SAMPLE_EXTRA = 1_000_000;
export const SAMPLE_MINIMUM_PLAN = simulateRepayment(SAMPLE_DEBTS, 0, 'minimum');
export const SAMPLE_PLAN = simulateRepayment(SAMPLE_DEBTS, SAMPLE_EXTRA, 'avalanche');
export const SAMPLE_SAVED_INTEREST = SAMPLE_MINIMUM_PLAN.totalInterest - SAMPLE_PLAN.totalInterest;
