import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { UserDebt } from '../types/debt.ts';
import { getDue, getMonthItems, getPlans, getProgress, neverEnds } from './debts.ts';
import { parseDecimal, parseMillions } from './decimal.ts';

const TODAY = new Date(2026, 11, 12);
const card: UserDebt = {
  id: 'card',
  type: 'CREDIT_CARD',
  name: 'Thẻ tín dụng',
  lender: '',
  originalAmount: 36_000_000,
  balance: 30_000_000,
  annualRate: 34,
  isFlatRate: false,
  termMonths: null,
  upfrontFeeRate: 0,
  minPayment: 1_500_000,
  dueDay: 15,
  createdAt: '2026-10-01',
  payments: [],
  payoffAmount: 30_850_000,
};
const later: UserDebt = {
  ...card,
  id: 'later',
  annualRate: 18,
  balance: 8_000_000,
  payoffAmount: 8_120_000,
  dueDay: 5,
};
const paid = (debt: UserDebt, paidOn: string): UserDebt => ({
  ...debt,
  payments: [{ id: 'p', amount: 800_000, paidOn }],
});
const day = (debt: UserDebt, today = TODAY) => {
  const { date, daysLeft } = getDue(debt, today);
  return [date.getDate(), date.getMonth() + 1, daysLeft];
};

test('the next payment is this month, next month once paid, and overdue when missed', () => {
  assert.deepEqual(day(card), [15, 12, 3]);
  assert.deepEqual(day(paid(card, '2026-12-02')), [15, 1, 34]);
  assert.deepEqual(day(paid(card, '2026-11-15')), [15, 12, 3]);
  assert.deepEqual(day(later), [5, 12, -7]);
});

test('a debt entered after its due day starts next month instead of overdue', () => {
  assert.deepEqual(day({ ...later, createdAt: '2026-12-12' }), [5, 1, 24]);
});

test('due day 31 moves to the last day of a short month', () => {
  assert.deepEqual(day({ ...card, dueDay: 31 }, new Date(2027, 1, 10)), [28, 2, 18]);
});

test('extra money goes to the highest rate, and paid debts move to the end', () => {
  const items = getMonthItems([paid(later, '2026-12-04'), card], 1_000_000, TODAY);
  assert.deepEqual(
    items.map(({ debt, amount, extra }) => [debt.id, amount, extra]),
    [
      ['card', 2_500_000, 1_000_000],
      ['later', 800_000, 0],
    ],
  );
});

test('a debt cleared this month stays on the list, one cleared earlier does not', () => {
  const cleared = { ...later, balance: 0, payoffAmount: 0 };
  assert.equal(getMonthItems([paid(cleared, '2026-12-04')], 0, TODAY).length, 1);
  assert.equal(getMonthItems([paid(cleared, '2026-11-04')], 0, TODAY).length, 0);
});

test('a minimum below the interest never ends until extra money is added', () => {
  const stuck = { ...card, minPayment: 500_000 };
  assert.ok(neverEnds(getPlans([stuck], 0).minimum));
  assert.ok(!neverEnds(getPlans([stuck], 2_000_000).plan));
});

test('a debt first due next month is not asked for this month', () => {
  assert.deepEqual(getMonthItems([{ ...later, createdAt: '2026-12-12' }], 0, TODAY), []);
});

test('progress compares what is owed with everything borrowed', () => {
  assert.equal(getProgress([{ ...card, balance: 9_000_000 }]), 0.75);
});

test('decimals are read the way people type them', () => {
  assert.deepEqual(['1,5', '1.5', '1.500', ' 30 ', '1.234,5'].map(parseDecimal), [1.5, 1.5, 1500, 30, 1234.5]);
  for (const text of ['', 'abc', '-3', '1,2,3']) assert.equal(parseDecimal(text), undefined);
  assert.equal(parseMillions('1,25'), 1_250_000);
});
