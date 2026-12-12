import type { RateTerms } from '@/utils/finance';

export type DebtType = 'CREDIT_CARD' | 'LOAN' | 'PAY_LATER' | 'OTHER';

/** What the user fills in. Amounts are whole VND. */
export interface DebtInput extends RateTerms {
  type: DebtType;
  name: string;
  lender: string;
  balance: number;
  minPayment: number;
  dueDay: number;
}

export interface Payment {
  id: string;
  amount: number;
  /** YYYY-MM-DD */
  paidOn: string;
}

export interface UserDebt extends DebtInput {
  id: string;
  /** YYYY-MM-DD */
  createdAt: string;
  /** Latest first. */
  payments: Payment[];
  /** What clears the debt today, interest included. */
  payoffAmount: number;
}
