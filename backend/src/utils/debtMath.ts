export interface DebtTerms {
  originalAmount: number;
  annualRate: number;
  isFlatRate: boolean;
  termMonths: number | null;
}

/**
 * Monthly rate on the balance still owed (0.02 = 2%). A flat rate is charged on the original amount for the whole
 * term, so it is converted to the declining-balance rate with the same payments.
 * Keep in step with `calcDebtRates` in the frontend.
 */
export function getMonthlyRate({ originalAmount, annualRate, isFlatRate, termMonths }: DebtTerms): number {
  const nominal = annualRate / 1200;
  if (!isFlatRate || !termMonths || nominal === 0) return nominal;

  const payment = originalAmount / termMonths + originalAmount * nominal;
  let low = 1e-9;
  let high = 1;
  for (let i = 0; i < 60; i++) {
    const rate = (low + high) / 2;
    if ((payment * (1 - (1 + rate) ** -termMonths)) / rate > originalAmount) low = rate;
    else high = rate;
  }
  return (low + high) / 2;
}

/** Months since year 0, so calendar months can be compared and subtracted. */
export const toMonthIndex = (date: Date) => date.getUTCFullYear() * 12 + date.getUTCMonth();

interface OwedInput extends DebtTerms {
  balance: number;
  createdAt: Date;
}

/**
 * What clears the debt in the month of `on`, in whole VND. Interest is added once per calendar month: several payments
 * in a month are charged once, and skipped months still count. The month the debt was entered in is free, because the
 * balance people copy from a statement already includes its interest (same rule as FinSight).
 */
export function getAmountOwed(debt: OwedInput, lastPaidOn: Date | null, on: Date): number {
  const chargedUntil = Math.max(toMonthIndex(debt.createdAt), lastPaidOn ? toMonthIndex(lastPaidOn) : 0);
  const months = Math.max(0, toMonthIndex(on) - chargedUntil);
  return Math.round(debt.balance * (1 + getMonthlyRate(debt)) ** months);
}
