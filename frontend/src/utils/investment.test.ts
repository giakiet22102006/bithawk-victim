import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ASSET_IDS } from '../constants/investment.ts';
import {
  compareWithDebt,
  getAllocation,
  getPortfolioRates,
  getProjection,
  getSentimentBand,
  growMonthly,
} from './investment.ts';

const total = (allocation: Record<string, number>) =>
  Math.round(Object.values(allocation).reduce((sum, weight) => sum + weight, 0) * 10) / 10;

test('every mix of choices adds up to 100 and never goes negative', () => {
  for (const profile of ['low', 'medium', 'high'] as const) {
    for (const horizon of ['short', 'medium', 'long'] as const) {
      for (const score of [0, 38, 50, 70, 100]) {
        const allocation = getAllocation(profile, horizon, score);
        assert.equal(total(allocation), 100, `${profile} ${horizon} ${score}`);
        assert.ok(ASSET_IDS.every((id) => allocation[id] >= 0));
      }
    }
  }
});

test('a neutral market leaves the base weights alone', () => {
  assert.deepEqual(getAllocation('medium', 'medium', 50), {
    savings: 30,
    gold: 20,
    bonds: 15,
    stocks: 30,
    crypto: 5,
  });
  assert.equal(getSentimentBand(38).label, 'Sợ hãi');
});

test('monthly payments grow with their rate', () => {
  assert.equal(growMonthly(100, 0, 12), 1200);
  assert.ok(Math.abs(growMonthly(100, 0.12, 2) - 201) < 1e-9);
});

test('the scenarios stay in order around what was paid in', () => {
  const rates = getPortfolioRates(getAllocation('high', 'long', 38));
  const last = getProjection(1_000_000, rates, 5).at(-1)!;
  assert.equal(last.paidIn, 60_000_000);
  assert.ok(last.bad < last.expected && last.expected < last.good);
});

test('a costly debt beats what investing is expected to bring', () => {
  const rates = getPortfolioRates(getAllocation('medium', 'medium', 38));
  const result = compareWithDebt(1_000_000, 0.336, rates);
  assert.ok(result.saved > result.expected);
  assert.ok(result.bad < 0);
});
