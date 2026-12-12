import type { DebtRates } from './finance';

/** Round before subtracting, so the printed lines always add up to the printed total. */
const round = (rate: number) => Math.round(rate * 10) / 10;

/** The advertised rate and what each hidden cost adds to it, in percentage points. */
export function getRateLines(rates: DebtRates) {
  const advertised = round(rates.advertisedAnnualRate);
  const declining = round(rates.decliningBalanceAnnualRate);
  const feeAdjusted = round(rates.feeAdjustedAnnualRate);
  const effective = round(rates.effectiveAnnualRate);
  return {
    advertised,
    onOriginalAmount: declining - advertised,
    upfrontFee: feeAdjusted - declining,
    compounding: effective - feeAdjusted,
    effective,
  };
}
