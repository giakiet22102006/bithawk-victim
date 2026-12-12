import { formatAmount } from '@/utils/format';

const BILLION = 1_000_000_000;
const decimal = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });

/** Long projections run into billions. */
export const formatWealth = (amount: number) =>
  Math.abs(amount) >= BILLION ? `${decimal.format(amount / BILLION)} tỷ` : formatAmount(amount);

export const formatSigned = (amount: number) => `${amount >= 0 ? '+' : '−'}${formatWealth(Math.abs(amount))}`;
