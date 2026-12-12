import type { UserDebt } from '../types/debt';

const TYPES: Record<UserDebt['type'], string> = {
  CREDIT_CARD: 'Thẻ tín dụng',
  LOAN: 'Vay trả góp',
  PAY_LATER: 'Trả sau',
  OTHER: 'Khác',
};

/**
 * A spreadsheet runs a cell starting with these as a formula. Names are typed by people, so such a cell gets a quote
 * in front and is shown as text.
 */
const toCell = (value: string | number) => {
  const text = String(value);
  const safe = typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

const toLines = (rows: (string | number)[][]) => rows.map((row) => row.map(toCell).join(','));

/** Debts, then their recent payments, as CSV. Amounts are in VND. */
export function buildDebtsCsv(debts: UserDebt[]) {
  const debtRows = debts.map((debt) => [
    debt.name,
    TYPES[debt.type],
    debt.lender,
    debt.originalAmount,
    debt.balance,
    debt.annualRate,
    debt.isFlatRate ? 'Trên số vay đầu' : 'Trên dư nợ',
    debt.minPayment,
    debt.dueDay,
  ]);
  const paymentRows = debts.flatMap((debt) =>
    debt.payments.map((payment) => [debt.name, payment.paidOn, payment.amount]),
  );

  const lines = [
    ...toLines([
      [
        'Khoản nợ',
        'Loại',
        'Bên cho vay',
        'Vay ban đầu (đ)',
        'Dư nợ (đ)',
        'Lãi mỗi năm (%)',
        'Cách tính lãi',
        'Trả tối thiểu (đ)',
        'Ngày đến hạn',
      ],
      ...debtRows,
    ]),
    '',
    ...toLines([['Khoản nợ', 'Ngày trả', 'Số tiền (đ)'], ...paymentRows]),
  ];
  /* The mark at the front tells Excel the file is UTF-8, or Vietnamese comes out garbled. */
  return `﻿${lines.join('\r\n')}\r\n`;
}
