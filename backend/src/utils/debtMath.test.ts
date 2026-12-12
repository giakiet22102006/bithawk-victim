import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getAmountOwed, getMonthlyRate } from './debtMath.js';

const card = { originalAmount: 36_000_000, annualRate: 36, isFlatRate: false, termMonths: null };
const debt = { ...card, balance: 10_000_000, createdAt: new Date('2026-12-10') };
const on = (date: string) => new Date(date);

test('a flat rate costs more than the same rate on a declining balance', () => {
  const loan = { originalAmount: 50_000_000, annualRate: 14, termMonths: 36 };
  assert.ok(Math.abs(getMonthlyRate({ ...loan, isFlatRate: false }) - 14 / 1200) < 1e-12);
  assert.ok(Math.abs(getMonthlyRate({ ...loan, isFlatRate: true }) * 1200 - 24.4) < 0.1);
});

test('the month a debt is entered in is free, later months add interest once', () => {
  assert.equal(getAmountOwed(debt, null, on('2026-12-15')), 10_000_000);
  assert.equal(getAmountOwed(debt, null, on('2027-01-15')), 10_300_000);
  assert.equal(getAmountOwed(debt, on('2026-12-15'), on('2027-01-15')), 10_300_000);
});

test('a second payment in the same month adds none, and neither does a backdated one', () => {
  assert.equal(getAmountOwed(debt, on('2027-01-15'), on('2027-01-28')), 10_000_000);
  assert.equal(getAmountOwed(debt, on('2027-01-15'), on('2026-12-28')), 10_000_000);
});

test('skipped months still add interest', () => {
  assert.equal(getAmountOwed(debt, on('2026-12-15'), on('2027-02-15')), 10_609_000);
});

test('a debt without interest only owes its balance', () => {
  assert.equal(getAmountOwed({ ...debt, annualRate: 0 }, null, on('2027-06-01')), 10_000_000);
});
