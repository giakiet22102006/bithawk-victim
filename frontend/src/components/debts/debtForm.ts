import type { DebtInput, DebtType, UserDebt } from '@/types/debt';
import { parseDecimal, parseMillions, toDecimalText, toMillionsText } from '@/utils/decimal';
import { getDebtType } from './debtTypes';

/** The form as typed. Amounts are in millions. */
export interface DebtFormValues {
  type: DebtType;
  name: string;
  lender: string;
  originalAmount: string;
  balance: string;
  annualRate: string;
  termMonths: string;
  upfrontFeeRate: string;
  isFlatRate: boolean;
  minPayment: string;
  dueDay: number;
}

export type DebtField = Exclude<keyof DebtFormValues, 'type' | 'isFlatRate' | 'dueDay'>;
export type DebtFormErrors = Partial<Record<DebtField, string>>;

export const toFormValues = (debt?: UserDebt): DebtFormValues => ({
  type: debt?.type ?? 'CREDIT_CARD',
  name: debt?.name ?? '',
  lender: debt?.lender ?? '',
  originalAmount: debt ? toMillionsText(debt.originalAmount) : '',
  balance: debt ? toMillionsText(debt.balance) : '',
  annualRate: debt ? toDecimalText(debt.annualRate) : '',
  termMonths: debt?.termMonths ? String(debt.termMonths) : '',
  upfrontFeeRate: debt?.upfrontFeeRate ? toDecimalText(debt.upfrontFeeRate) : '',
  isFlatRate: debt?.isFlatRate ?? true,
  minPayment: debt ? toMillionsText(debt.minPayment) : '',
  dueDay: debt?.dueDay ?? 15,
});

const LIMITS = { annualRate: 200, termMonths: 360, upfrontFeeRate: 20 };

/** What can be sent, and what still has to be fixed. Keep the limits in step with `debtBody` in the backend. */
export function readDebtForm(values: DebtFormValues, editedDebt?: UserDebt) {
  const isLoan = values.type === 'LOAN';
  const errors: DebtFormErrors = {};

  const balance = parseMillions(values.balance);
  if (balance === undefined) errors.balance = 'Nhập dư nợ, ví dụ 12,5.';
  else if (balance === 0 && !editedDebt) errors.balance = 'Dư nợ phải lớn hơn 0.';

  const annualRate = parseDecimal(values.annualRate);
  if (annualRate === undefined) errors.annualRate = 'Nhập lãi mỗi năm, không có lãi thì nhập 0.';
  else if (annualRate > LIMITS.annualRate) errors.annualRate = `Tối đa ${LIMITS.annualRate}% mỗi năm.`;

  const minPayment = parseMillions(values.minPayment);
  if (!minPayment) errors.minPayment = 'Nhập số tiền trả mỗi tháng.';

  let originalAmount = editedDebt && editedDebt.type !== 'LOAN' ? editedDebt.originalAmount : balance;
  let termMonths: number | null = null;
  let upfrontFeeRate = 0;
  if (isLoan) {
    originalAmount = parseMillions(values.originalAmount);
    if (!originalAmount) errors.originalAmount = 'Nhập số tiền đã vay.';
    else if (balance !== undefined && originalAmount < balance) errors.originalAmount = 'Không thể nhỏ hơn dư nợ.';

    const months = parseDecimal(values.termMonths);
    if (!months || !Number.isInteger(months)) errors.termMonths = 'Nhập số tháng, ví dụ 24.';
    else if (months > LIMITS.termMonths) errors.termMonths = `Tối đa ${LIMITS.termMonths} tháng.`;
    else termMonths = months;

    const fee = values.upfrontFeeRate.trim() ? parseDecimal(values.upfrontFeeRate) : 0;
    if (fee === undefined) errors.upfrontFeeRate = 'Nhập phần trăm, ví dụ 3.';
    else if (fee > LIMITS.upfrontFeeRate) errors.upfrontFeeRate = `Tối đa ${LIMITS.upfrontFeeRate}%.`;
    else upfrontFeeRate = fee;
  }

  const isValid = Object.values(errors).every((error) => !error);
  const input: DebtInput | undefined =
    isValid && balance !== undefined && annualRate !== undefined && minPayment && originalAmount
      ? {
          type: values.type,
          name: values.name.trim() || getDebtType(values.type).label,
          lender: values.lender.trim(),
          originalAmount: Math.max(originalAmount, balance),
          balance,
          annualRate,
          isFlatRate: isLoan && values.isFlatRate,
          termMonths,
          upfrontFeeRate,
          minPayment,
          dueDay: values.dueDay,
        }
      : undefined;
  return { errors, input };
}
