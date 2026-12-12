import type { Debt } from '@/utils/finance';

/** One illustrative person, reused by every demo on the landing page so the numbers agree. */
export const SAMPLE_INCOME = 18_000_000;

export const SAMPLE_DEBTS: (Debt & { dueDay: number })[] = [
  { name: 'Thẻ tín dụng', balance: 30_000_000, annualRate: 34, minPayment: 1_500_000, dueDay: 15 },
  { name: 'Vay tiêu dùng', balance: 45_000_000, annualRate: 24, minPayment: 2_000_000, dueDay: 20 },
  { name: 'Ví trả sau', balance: 8_000_000, annualRate: 18, minPayment: 800_000, dueDay: 5 },
];
