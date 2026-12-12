import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcDebtRates, calcLoanCost, simulateRepayment } from './finance.ts';

test('a free loan has no effective rate', () => {
  const cost = calcLoanCost({ principal: 12_000_000, months: 12, flatMonthlyRate: 0, upfrontFeeRate: 0 });
  assert.equal(cost.monthlyPayment, 1_000_000);
  assert.equal(cost.effectiveAnnualRate, 0);
});

test('a one-month loan compounds its monthly rate', () => {
  const cost = calcLoanCost({ principal: 10_000_000, months: 1, flatMonthlyRate: 2, upfrontFeeRate: 0 });
  assert.ok(Math.abs(cost.effectiveAnnualRate - (1.02 ** 12 - 1) * 100) < 1e-4);
});

test('the effective rate discounts every payment back to the amount received', () => {
  const cost = calcLoanCost({ principal: 20_000_000, months: 12, flatMonthlyRate: 1.5, upfrontFeeRate: 3 });
  const monthlyRate = (1 + cost.effectiveAnnualRate / 100) ** (1 / 12) - 1;
  let presentValue = 0;
  for (let month = 1; month <= 12; month++) presentValue += cost.monthlyPayment / (1 + monthlyRate) ** month;
  assert.ok(Math.abs(presentValue - 19_400_000) < 1);
  assert.ok(cost.effectiveAnnualRate > cost.advertisedAnnualRate);
});

test('each hidden cost raises the rate', () => {
  const cost = calcLoanCost({ principal: 20_000_000, months: 12, flatMonthlyRate: 1.5, upfrontFeeRate: 3 });
  assert.ok(cost.advertisedAnnualRate < cost.decliningBalanceAnnualRate);
  assert.ok(cost.decliningBalanceAnnualRate < cost.feeAdjustedAnnualRate);
  assert.ok(cost.feeAdjustedAnnualRate < cost.effectiveAnnualRate);
});

const debts = [
  { name: 'small, cheap', balance: 8_000_000, annualRate: 18, minPayment: 800_000 },
  { name: 'large, expensive', balance: 30_000_000, annualRate: 34, minPayment: 1_500_000 },
];

test('avalanche costs no more than snowball, and both beat minimum payments', () => {
  const [minimum, avalanche, snowball] = (['minimum', 'avalanche', 'snowball'] as const).map((strategy) =>
    simulateRepayment(debts, 1_000_000, strategy),
  );
  assert.ok(avalanche.totalInterest < snowball.totalInterest);
  assert.ok(snowball.totalInterest < minimum.totalInterest);
  assert.ok(avalanche.months < minimum.months);
  assert.equal(Math.round(avalanche.balances.at(-1) ?? -1), 0);
});

test('each strategy clears its priority debt first and the last payoff ends the plan', () => {
  const avalanche = simulateRepayment(debts, 10_000_000, 'avalanche');
  const snowball = simulateRepayment(debts, 10_000_000, 'snowball');
  assert.equal(avalanche.payoffs.length, 2);
  assert.equal(avalanche.payoffs[0].name, 'large, expensive');
  assert.equal(snowball.payoffs[0].name, 'small, cheap');
  assert.equal(avalanche.payoffs.at(-1)?.month, avalanche.months);
});

test('a fee makes a declining-balance loan cost more than its nominal rate', () => {
  const loan = { originalAmount: 30_000_000, annualRate: 18, isFlatRate: false, termMonths: 24 };
  const free = calcDebtRates({ ...loan, upfrontFeeRate: 0 });
  const withFee = calcDebtRates({ ...loan, upfrontFeeRate: 3 });
  assert.equal(free.feeAdjustedAnnualRate, 18);
  assert.equal(withFee.decliningBalanceAnnualRate, 18);
  assert.ok(withFee.feeAdjustedAnnualRate > 20);
});

test('a card without a term only compounds its rate', () => {
  const rates = calcDebtRates({
    originalAmount: 36_000_000,
    annualRate: 34,
    isFlatRate: false,
    termMonths: null,
    upfrontFeeRate: 0,
  });
  assert.equal(rates.feeAdjustedAnnualRate, 34);
  assert.ok(Math.abs(rates.effectiveAnnualRate - 39.83) < 0.01);
});

test('two debts with the same name are both reported as cleared', () => {
  const twins = [debts[0], { ...debts[0], balance: 4_000_000 }];
  assert.equal(simulateRepayment(twins, 0, 'avalanche').payoffs.length, 2);
});

test('a debt whose minimum never covers interest stops at the cap', () => {
  const stuck = [{ name: 'stuck', balance: 10_000_000, annualRate: 36, minPayment: 100_000 }];
  assert.equal(simulateRepayment(stuck, 0, 'minimum').months, 600);
});
