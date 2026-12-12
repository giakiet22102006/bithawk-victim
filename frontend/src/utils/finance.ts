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

export function calcLoanCost({ principal, months, flatMonthlyRate, upfrontFeeRate }: LoanOffer) {
  const monthlyPayment = principal / months + principal * (flatMonthlyRate / 100);
  const received = principal * (1 - upfrontFeeRate / 100);
  const monthlyRate = solveMonthlyRate(received, monthlyPayment, months);

  let balance = received;
  const paidByMonth = Array.from({ length: months }, (_, index) => {
    balance -= monthlyPayment - balance * monthlyRate;
    const principalPaid = received - balance;
    return { principalPaid, costPaid: monthlyPayment * (index + 1) - principalPaid };
  });

  return {
    monthlyPayment,
    totalCost: monthlyPayment * months - received,
    advertisedAnnualRate: flatMonthlyRate * 12,
    /** Same payments measured on the balance still owed, before counting the upfront fee. */
    decliningBalanceAnnualRate: solveMonthlyRate(principal, monthlyPayment, months) * 1200,
    /** The above plus the upfront fee, before monthly compounding. */
    feeAdjustedAnnualRate: monthlyRate * 1200,
    effectiveAnnualRate: ((1 + monthlyRate) ** 12 - 1) * 100,
    /** Running totals after each payment, split into money returned and interest plus fees. */
    paidByMonth,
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

const MAX_MONTHS = 600;

export function simulateRepayment(debts: Debt[], extraPerMonth: number, strategy: RepaymentStrategy) {
  const open = debts.map((debt) => ({ ...debt }));
  const budget = debts.reduce((sum, debt) => sum + debt.minPayment, 0) + extraPerMonth;
  const total = () => open.reduce((sum, debt) => sum + debt.balance, 0);
  const balances = [total()];
  const payoffs: { name: string; month: number }[] = [];
  let totalInterest = 0;

  while (total() > 1 && balances.length <= MAX_MONTHS) {
    let remaining = budget;
    for (const debt of open) {
      const interest = calcMonthlyInterest(debt);
      totalInterest += interest;
      const payment = Math.min(debt.minPayment, debt.balance + interest);
      debt.balance += interest - payment;
      remaining -= payment;
    }

    if (strategy !== 'minimum') {
      const byPriority = [...open].sort((a, b) =>
        strategy === 'avalanche' ? b.annualRate - a.annualRate : a.balance - b.balance,
      );
      for (const debt of byPriority) {
        const payment = Math.min(remaining, debt.balance);
        debt.balance -= payment;
        remaining -= payment;
      }
    }
    for (const { name, balance } of open) {
      if (balance <= 1 && !payoffs.some((payoff) => payoff.name === name))
        payoffs.push({ name, month: balances.length });
    }
    balances.push(total());
  }

  return {
    months: balances.length - 1,
    totalInterest,
    balances,
    /** The month each debt is cleared, earliest first. */
    payoffs,
  };
}
