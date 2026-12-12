import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Transaction } from '../types/spending';
import {
  filterTransactions,
  getBreakdown,
  getRecentMonths,
  getTotals,
  groupByDay,
  inMonth,
  NO_FILTERS,
} from './spending.ts';
import { buildMockTransactions, buildMockWallets, MOCK_SALARY } from './spendingMock.ts';

const TODAY = new Date(2026, 11, 12);

const item = (id: string, date: string, category: Transaction['category'], amount: number): Transaction => ({
  id,
  date,
  category,
  note: id,
  amount,
  walletId: category === 'food' ? 'cash' : 'bank',
});

const LIST = [
  item('lương', '2026-12-01', 'salary', 20),
  item('chợ', '2026-12-04', 'food', 3),
  item('thẻ', '2026-12-04', 'debt', 5),
  item('chợ cũ', '2026-11-04', 'food', 2),
  item('chợ cuối tháng', '2026-11-25', 'food', 9),
];
const [NOVEMBER, DECEMBER] = getRecentMonths(TODAY, 2);

test('months run across the new year, oldest first', () => {
  assert.deepEqual(
    getRecentMonths(new Date(2027, 0, 31), 3).map(({ key }) => key),
    ['2026-11', '2026-12', '2027-01'],
  );
});

test('debt payments are counted apart from living costs', () => {
  assert.deepEqual(getTotals(inMonth(LIST, DECEMBER)), { income: 20, spent: 3, debt: 5 });
});

test('filters narrow the list, newest first', () => {
  const ids = (filters: object) => filterTransactions(LIST, { ...NO_FILTERS, ...filters }).map(({ id }) => id);
  assert.deepEqual(ids({ type: 'in' }), ['lương']);
  assert.deepEqual(ids({ walletId: 'cash' }), ['chợ', 'chợ cuối tháng', 'chợ cũ']);
  assert.deepEqual(ids({ query: 'TRẢ NỢ' }), ['thẻ']);
  assert.equal(ids({ category: 'food', type: 'in' }).length, 0);
});

test('clearing drops the category and wallet too', () => {
  const filtered = { ...NO_FILTERS, category: 'food', walletId: 'cash', query: 'chợ' };
  assert.equal(filterTransactions(LIST, { ...filtered, ...NO_FILTERS }).length, LIST.length);
});

test('a day shows what it netted', () => {
  const [day] = groupByDay(filterTransactions(inMonth(LIST, DECEMBER), NO_FILTERS));
  assert.deepEqual([day.date, day.items.length, day.net], ['2026-12-04', 2, -8]);
});

test('an unfinished month is compared with the same days of the last one', () => {
  const rows = getBreakdown(inMonth(LIST, DECEMBER), inMonth(LIST, NOVEMBER), 12);
  assert.deepEqual(rows, [
    { category: 'debt', amount: 5, change: undefined },
    { category: 'food', amount: 3, change: 0.5 },
  ]);
});

test('the mock never invents the future and pays the salary on the 1st', () => {
  for (const today of [new Date(2027, 0, 1), TODAY]) {
    const list = buildMockTransactions(today, MOCK_SALARY);
    const current = inMonth(list, getRecentMonths(today, 1)[0]);
    assert.ok(current.every(({ date }) => Number(date.slice(8)) <= today.getDate()));
    assert.equal(current.filter(({ category }) => category === 'salary').length, 1);
  }
});

test('the sample wallets add up to what the month left', () => {
  const wallets = buildMockWallets({ income: 26_000_000, spent: 10_000_000, debt: 2_000_000 }, MOCK_SALARY);
  assert.equal(
    wallets.reduce((sum, { balance }) => sum + balance, 0),
    1_230_000 + 14_000_000,
  );
});
