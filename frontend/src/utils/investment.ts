import { ASSET_IDS, ASSETS, BASE_ALLOCATIONS, HORIZON_OVERLAYS, SENTIMENT_BANDS } from '../constants/investment.ts';
import type { Allocation, Horizon, RiskProfile } from '../types/investment';

export const getSentimentBand = (score: number) =>
  SENTIMENT_BANDS.find(({ max }) => score <= max) ?? SENTIMENT_BANDS[SENTIMENT_BANDS.length - 1];

/** The base weights of a profile, moved by the horizon and the market's mood, adding up to 100. */
export function getAllocation(profile: RiskProfile, horizon: Horizon, score: number): Allocation {
  const { overlay } = getSentimentBand(score);
  const raw = ASSET_IDS.map((id) =>
    Math.max(0, BASE_ALLOCATIONS[profile][id] + (HORIZON_OVERLAYS[horizon][id] ?? 0) + (overlay[id] ?? 0)),
  );
  const total = raw.reduce((sum, weight) => sum + weight, 0);
  const rounded = raw.map((weight) => Math.round((weight / total) * 1000) / 10);
  /* Rounding can leave a tenth over or under: the largest share absorbs it. */
  const largest = rounded.indexOf(Math.max(...rounded));
  const spare = 100 - rounded.reduce((sum, weight) => sum + weight, 0);
  rounded[largest] = Math.round((rounded[largest] + spare) * 10) / 10;
  return Object.fromEntries(ASSET_IDS.map((id, index) => [id, rounded[index]])) as Allocation;
}

/** Yearly return of a whole portfolio, as fractions: expected, in a bad year and in a good one. */
export function getPortfolioRates(allocation: Allocation) {
  const mix = (key: 'expected' | 'bad' | 'good') =>
    ASSET_IDS.reduce((sum, id) => sum + (allocation[id] / 100) * ASSETS[id][key], 0);
  return { expected: mix('expected'), bad: mix('bad'), good: mix('good') };
}

export type PortfolioRates = ReturnType<typeof getPortfolioRates>;

/** What the same amount paid in every month is worth, growing at a yearly rate (a fraction). */
export const growMonthly = (monthly: number, yearly: number, months: number) =>
  Math.abs(yearly) < 1e-9 ? monthly * months : monthly * (((1 + yearly / 12) ** months - 1) / (yearly / 12));

/**
 * A simple estimate, not a market model: good and bad years even out over time, so the distance from the expected
 * return shrinks with the square root of the years.
 */
export function getProjection(monthly: number, rates: PortfolioRates, years: number) {
  const narrow = (edge: number, month: number) =>
    rates.expected + (edge - rates.expected) / Math.sqrt(Math.max(1, month / 12));
  return Array.from({ length: years * 12 + 1 }, (_, month) => ({
    month,
    paidIn: monthly * month,
    expected: growMonthly(monthly, rates.expected, month),
    bad: growMonthly(monthly, narrow(rates.bad, month), month),
    good: growMonthly(monthly, narrow(rates.good, month), month),
  }));
}

/** What a year of paying `monthly` into a debt saves in interest, against what investing it could gain. */
export function compareWithDebt(monthly: number, debtRate: number, rates: PortfolioRates) {
  const gain = (yearly: number) => growMonthly(monthly, yearly, 12) - monthly * 12;
  return { saved: gain(debtRate), expected: gain(rates.expected), bad: gain(rates.bad), good: gain(rates.good) };
}
