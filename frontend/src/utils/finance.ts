export interface LoanOffer {
  principal: number;
  months: number;
  /** Advertised monthly rate in %, charged on the original principal (flat rate). */
  flatMonthlyRate: number;
  /** Fee withheld from the payout, in % of the principal. */
  upfrontFeeRate: number;
}

/** Monthly rate (0.02 = 2%) at which `months` equal payments are worth `received` today. */
function solveMonthlyRate(received: number, payment: number, months: number): number {
  if (payment * months <= received) return 0;
  const presentValue = (rate: number) => (payment * (1 - (1 + rate) ** -months)) / rate;
  let low = 1e-9;
  let high = 1;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (presentValue(mid) > received) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export interface RateTerms {
  originalAmount: number;
  /** Advertised yearly rate in %. */
  annualRate: number;
  /** True when interest is charged on the original amount for the whole term. */
  isFlatRate: boolean;
  /** Null for debts without instalments, such as credit cards. */
  termMonths: number | null;
  /** Fee withheld from the payout, in % of the original amount. */
  upfrontFeeRate: number;
}

/** The equal monthly payment of an instalment loan. */
export function getInstalment({
  originalAmount,
  annualRate,
  isFlatRate,
  termMonths,
}: RateTerms & { termMonths: number }) {
  const nominal = annualRate / 1200;
  return !isFlatRate && nominal > 0
    ? (originalAmount * nominal) / (1 - (1 + nominal) ** -termMonths)
    : originalAmount / termMonths + originalAmount * nominal;
}

/** What a debt really costs, one hidden cost at a time. Every rate is yearly, in %. */
export function calcDebtRates({ originalAmount, annualRate, isFlatRate, termMonths, upfrontFeeRate }: RateTerms) {
  let decliningBalanceRate = annualRate;
  let feeAdjustedRate = annualRate;

  if (termMonths) {
    const payment = getInstalment({ originalAmount, annualRate, isFlatRate, termMonths, upfrontFeeRate });
    if (isFlatRate) decliningBalanceRate = solveMonthlyRate(originalAmount, payment, termMonths) * 1200;
    feeAdjustedRate = upfrontFeeRate
      ? solveMonthlyRate(originalAmount * (1 - upfrontFeeRate / 100), payment, termMonths) * 1200
      : decliningBalanceRate;
  }

  return {
    advertisedAnnualRate: annualRate,
    /** Same payments measured on the balance still owed. This is what each month's interest is based on. */
    decliningBalanceAnnualRate: decliningBalanceRate,
    /** The above plus the upfront fee, before monthly compounding. */
    feeAdjustedAnnualRate: feeAdjustedRate,
    effectiveAnnualRate: ((1 + feeAdjustedRate / 1200) ** 12 - 1) * 100,
  };
}

export type DebtRates = ReturnType<typeof calcDebtRates>;

export function calcLoanCost({ principal, months, flatMonthlyRate, upfrontFeeRate }: LoanOffer) {
  return {
    monthlyPayment: principal / months + principal * (flatMonthlyRate / 100),
    ...calcDebtRates({
      originalAmount: principal,
      annualRate: flatMonthlyRate * 12,
      isFlatRate: true,
      termMonths: months,
      upfrontFeeRate,
    }),
  };
}

export type LoanCost = ReturnType<typeof calcLoanCost>;

export interface Debt {
  name: string;
  balance: number;
  /** Annual rate in %, charged monthly on the remaining balance. */
  annualRate: number;
  minPayment: number;
}

export const calcMonthlyInterest = ({ balance, annualRate }: Debt) => (balance * annualRate) / 1200;

/** `minimum` pays only each debt's minimum and never redirects freed-up money. */
export type RepaymentStrategy = 'minimum' | 'avalanche' | 'snowball';

/** Where a plan that never ends stops being simulated. */
export const MAX_MONTHS = 600;

export function simulateRepayment(debts: Debt[], extraPerMonth: number, strategy: RepaymentStrategy) {
  const open = debts.map((debt) => ({ ...debt }));
  const budget = debts.reduce((sum, debt) => sum + debt.minPayment, 0) + extraPerMonth;
  const total = () => open.reduce((sum, debt) => sum + debt.balance, 0);
  const balances = [total()];
  /** `index` is the debt's place in the list given. */
  const payoffs: { name: string; month: number; index: number }[] = [];
  /** One row per month: what each debt is paid, in the order of the list given. */
  const schedule: number[][] = [];
  const unpaid = new Set(open);
  let totalInterest = 0;

  while (total() > 1 && balances.length <= MAX_MONTHS) {
    let remaining = budget;
    const paid = open.map(() => 0);
    for (const [index, debt] of open.entries()) {
      const interest = calcMonthlyInterest(debt);
      totalInterest += interest;
      const payment = Math.min(debt.minPayment, debt.balance + interest);
      debt.balance += interest - payment;
      remaining -= payment;
      paid[index] += payment;
    }

    if (strategy !== 'minimum') {
      const byPriority = [...open].sort((a, b) =>
        strategy === 'avalanche' ? b.annualRate - a.annualRate : a.balance - b.balance,
      );
      for (const debt of byPriority) {
        const payment = Math.min(remaining, debt.balance);
        debt.balance -= payment;
        remaining -= payment;
        paid[open.indexOf(debt)] += payment;
      }
    }
    schedule.push(paid);
    for (const debt of unpaid) {
      if (debt.balance > 1) continue;
      payoffs.push({ name: debt.name, month: balances.length, index: open.indexOf(debt) });
      unpaid.delete(debt);
    }
    balances.push(total());
  }

  return {
    months: balances.length - 1,
    totalInterest,
    balances,
    /** The month each debt is cleared, earliest first. */
    payoffs,
    schedule,
  };
}
