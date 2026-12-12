import { z } from 'zod';

const monthlyAmount = z.number().min(0).max(1e12).transform(Math.round);

export const settingsBody = z.object({
  monthlyIncome: monthlyAmount.nullable().optional(),
  extraPayment: monthlyAmount.optional(),
});
export type SettingsBody = z.infer<typeof settingsBody>;
