import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { UserDebt } from '../types/debt';
import { buildDebtsCsv } from './exportDebts.ts';

const debt: UserDebt = {
  id: '1',
  type: 'LOAN',
  name: '=2+3',
  lender: 'Ngân hàng "A", chi nhánh 1',
  originalAmount: 40_000_000,
  balance: 22_000_000,
  annualRate: 18.5,
  isFlatRate: false,
  termMonths: 24,
  upfrontFeeRate: 0,
  minPayment: 2_000_000,
  dueDay: 10,
  createdAt: '2026-08-01',
  payments: [{ id: 'p', amount: 2_000_000, paidOn: '2026-12-10' }],
  payoffAmount: 22_000_000,
};

test('debts and payments become a spreadsheet Excel can open', () => {
  const lines = buildDebtsCsv([debt]).split('\r\n');
  assert.ok(lines[0].startsWith('﻿Khoản nợ,'));
  assert.equal(
    lines[1],
    `'=2+3,Vay trả góp,"Ngân hàng ""A"", chi nhánh 1",40000000,22000000,18.5,Trên dư nợ,2000000,10`,
  );
  assert.equal(lines[2], '');
  assert.equal(lines[4], `'=2+3,2026-12-10,2000000`);
});
