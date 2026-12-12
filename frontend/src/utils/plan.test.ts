import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { UserDebt } from '../types/debt';
import { placeLabels } from './labelSpots.ts';
import { getRepaymentPlan, isExtraPayment } from './plan.ts';

const debt = (id: string, balance: number, annualRate: number): UserDebt => ({
  id,
  type: 'CREDIT_CARD',
  name: id,
  lender: '',
  originalAmount: balance,
  balance,
  annualRate,
  isFlatRate: false,
  termMonths: null,
  upfrontFeeRate: 0,
  minPayment: 1_000_000,
  dueDay: 15,
  createdAt: '2026-10-01',
  payments: [],
  payoffAmount: balance,
});

const DEBTS = [debt('lớn lãi cao', 20_000_000, 30), debt('nhỏ lãi thấp', 4_000_000, 12), debt('đã xong', 0, 40)];

test('each way clears the debts in its own order', () => {
  const ids = (strategy: 'avalanche' | 'snowball') =>
    getRepaymentPlan(DEBTS, 3_000_000, strategy).order.map((item) => item.debt.id);
  assert.deepEqual(ids('snowball'), ['nhỏ lãi thấp', 'lớn lãi cao']);
  assert.equal(ids('avalanche').length, 2);
});

test('the schedule pays the whole budget until the last month', () => {
  const plan = getRepaymentPlan(DEBTS, 3_000_000, 'avalanche');
  assert.equal(plan.schedule.length, plan.months);
  for (const row of plan.schedule.slice(0, -1)) {
    assert.ok(Math.abs(row.reduce((sum, paid) => sum + paid, 0) - 5_000_000) < 1);
  }
  /* Every debt has a payment for each month until it is cleared, and the extra goes to the highest rate. */
  for (const item of plan.order) assert.equal(item.payments.length, item.month);
  const priority = plan.order.find((item) => item.debt.annualRate === 30)!;
  assert.ok(isExtraPayment(priority.payments[0], priority.debt));
});

test('labels never cover each other or leave the scene', () => {
  const anchors = [
    { x: 500, y: 500, width: 200 },
    { x: 510, y: 495, width: 200 },
    { x: 520, y: 490, width: 200 },
  ];
  const spots = placeLabels(anchors, { left: 200, right: 900, top: 0 });
  const boxes = spots.map((spot, index) => ({ x: anchors[index].x + spot![0], y: anchors[index].y + spot![1] }));
  for (const [i, a] of boxes.entries()) {
    assert.ok(a.x >= 200 && a.x + 200 <= 900);
    for (const b of boxes.slice(i + 1)) assert.ok(Math.abs(a.x - b.x) >= 200 || Math.abs(a.y - b.y) >= 54);
  }
  assert.equal(placeLabels([{ x: 10, y: 10, width: 500 }], { left: 0, right: 100, top: 0 })[0], undefined);
});
