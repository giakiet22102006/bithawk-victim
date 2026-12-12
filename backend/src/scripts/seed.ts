import prisma from '../configs/prisma.js';
import { env } from '../configs/env.js';
import type { DebtType } from '../generated/prisma/client.js';
import { getAmountOwed, toMonthIndex } from '../utils/debtMath.js';
import { hashPassword } from '../utils/password.js';

/*
 * Demo accounts and debts, dated relative to today. Run again to refresh the dates: only the accounts below are
 * deleted and recreated, everyone else is left alone. Debt templates are adapted from FinSight's seed.
 */

/** Shared by every demo account. Public on purpose, so this script only runs against a local database. */
const DEMO_PASSWORD = 'FinSight@2026';

interface SeedDebt {
  type: DebtType;
  name: string;
  lender: string;
  originalAmount: number;
  /** Balance on the day the debt was entered. */
  balance: number;
  annualRate: number;
  isFlatRate?: boolean;
  termMonths?: number;
  upfrontFeeRate?: number;
  minPayment: number;
  /** Due day counted from today's day of month, so every run shows the same states. */
  dueIn: number;
  /** Months ago the debt was entered. */
  openedMonthsAgo: number;
  /** Paid once a month since then, the last payment taking what is left. */
  payment: number;
  isPaidThisMonth?: boolean;
}

interface SeedAccount {
  email: string;
  name: string;
  monthlyIncome: number | null;
  extraPayment: number;
  debts: SeedDebt[];
}

const ACCOUNTS: SeedAccount[] = [
  {
    email: 'demo@finsight.test',
    name: 'Nguyễn Minh Anh',
    monthlyIncome: 25_000_000,
    extraPayment: 2_000_000,
    debts: [
      {
        type: 'CREDIT_CARD',
        name: 'Thẻ tín dụng Visa',
        lender: 'Vietcombank',
        originalAmount: 50_000_000,
        balance: 24_000_000,
        annualRate: 28,
        minPayment: 1_500_000,
        payment: 2_500_000,
        dueIn: 3,
        openedMonthsAgo: 7,
      },
      {
        type: 'LOAN',
        name: 'Vay tiêu dùng',
        lender: 'FE Credit',
        originalAmount: 45_000_000,
        balance: 36_000_000,
        annualRate: 20,
        isFlatRate: true,
        termMonths: 36,
        upfrontFeeRate: 3,
        minPayment: 2_000_000,
        payment: 2_000_000,
        dueIn: 12,
        openedMonthsAgo: 6,
      },
      {
        type: 'LOAN',
        name: 'Trả góp xe máy',
        lender: 'HD Saison',
        originalAmount: 40_000_000,
        balance: 30_000_000,
        annualRate: 18,
        termMonths: 24,
        minPayment: 2_000_000,
        payment: 2_000_000,
        dueIn: -2,
        openedMonthsAgo: 5,
        isPaidThisMonth: true,
      },
      {
        type: 'PAY_LATER',
        name: 'SPayLater',
        lender: 'Shopee',
        originalAmount: 8_000_000,
        balance: 6_000_000,
        annualRate: 18,
        minPayment: 1_000_000,
        payment: 1_000_000,
        dueIn: 8,
        openedMonthsAgo: 4,
      },
      {
        type: 'OTHER',
        name: 'Mượn đóng học phí',
        lender: 'Người thân',
        originalAmount: 10_000_000,
        balance: 6_000_000,
        annualRate: 0,
        minPayment: 2_000_000,
        payment: 2_000_000,
        dueIn: 5,
        openedMonthsAgo: 4,
      },
    ],
  },
  {
    email: 'canhbao@finsight.test',
    name: 'Trần Quốc Bảo',
    monthlyIncome: 14_000_000,
    extraPayment: 0,
    debts: [
      {
        type: 'CREDIT_CARD',
        name: 'Thẻ tín dụng Online Plus',
        lender: 'VIB',
        originalAmount: 30_000_000,
        balance: 29_000_000,
        annualRate: 36,
        minPayment: 1_500_000,
        payment: 1_500_000,
        dueIn: -4,
        openedMonthsAgo: 4,
      },
      {
        type: 'LOAN',
        name: 'Vay tiền mặt',
        lender: 'Home Credit',
        originalAmount: 40_000_000,
        balance: 36_000_000,
        annualRate: 30,
        isFlatRate: true,
        termMonths: 24,
        upfrontFeeRate: 5,
        minPayment: 2_700_000,
        payment: 2_700_000,
        dueIn: 3,
        openedMonthsAgo: 3,
      },
      {
        type: 'PAY_LATER',
        name: 'Ví trả sau',
        lender: 'MoMo',
        originalAmount: 12_000_000,
        balance: 11_000_000,
        annualRate: 24,
        minPayment: 3_000_000,
        payment: 3_000_000,
        dueIn: 9,
        openedMonthsAgo: 2,
      },
    ],
  },
  {
    email: 'hetno@finsight.test',
    name: 'Lê Thu Hà',
    monthlyIncome: 20_000_000,
    extraPayment: 0,
    debts: [
      {
        type: 'CREDIT_CARD',
        name: 'Thẻ tín dụng Cash Back',
        lender: 'HSBC',
        originalAmount: 20_000_000,
        balance: 12_000_000,
        annualRate: 27,
        minPayment: 2_000_000,
        payment: 3_000_000,
        dueIn: 3,
        openedMonthsAgo: 8,
      },
      {
        type: 'PAY_LATER',
        name: 'Trả góp điện thoại',
        lender: 'Home Credit',
        originalAmount: 15_000_000,
        balance: 9_000_000,
        annualRate: 18,
        minPayment: 2_000_000,
        payment: 2_000_000,
        dueIn: 6,
        openedMonthsAgo: 7,
      },
    ],
  },
  { email: 'moi@finsight.test', name: 'Phạm Gia Huy', monthlyIncome: null, extraPayment: 0, debts: [] },
];

const today = new Date();

/** A day of the month `monthsAgo` months back, at midnight UTC like the dates the API stores. */
const dayIn = (monthsAgo: number, day: number) =>
  new Date(Date.UTC(today.getFullYear(), today.getMonth() - monthsAgo, day));

/** Replays the monthly payments with the app's own interest rules, so balances and history agree. */
function buildDebt({ dueIn, openedMonthsAgo, payment, isPaidThisMonth, ...terms }: SeedDebt) {
  const dueDay = Math.min(28, Math.max(1, today.getDate() + dueIn));
  const debt = {
    ...terms,
    isFlatRate: terms.isFlatRate ?? false,
    termMonths: terms.termMonths ?? null,
    dueDay,
    createdAt: dayIn(openedMonthsAgo, 1),
  };

  const payments: { amount: number; paidOn: Date }[] = [];
  let { balance } = debt;
  const lastMonth = isPaidThisMonth ? 0 : 1;
  for (let monthsAgo = openedMonthsAgo - 1; monthsAgo >= lastMonth && balance > 0; monthsAgo--) {
    const paidOn = dayIn(monthsAgo, monthsAgo === 0 ? Math.min(dueDay, today.getDate()) : dueDay);
    const lastPaidOn = payments.at(-1)?.paidOn ?? null;
    if (lastPaidOn && toMonthIndex(lastPaidOn) >= toMonthIndex(paidOn)) continue;

    const owed = getAmountOwed({ ...debt, balance }, lastPaidOn, paidOn);
    const amount = Math.min(payment, owed);
    payments.push({ amount, paidOn });
    balance = owed - amount;
  }

  return { ...debt, balance, payments: { create: payments } };
}

async function seed() {
  const { hostname } = new URL(env.DATABASE_URL);
  if (env.IS_PRODUCTION || !['localhost', '127.0.0.1'].includes(hostname)) {
    throw new Error('Demo accounts have a public password and may only be seeded into a local database.');
  }

  const passwordHash = await hashPassword(DEMO_PASSWORD);
  for (const { debts, ...account } of ACCOUNTS) {
    /* Deleting the account also deletes its sessions, debts and payments. */
    await prisma.user.deleteMany({ where: { email: account.email } });
    await prisma.user.create({ data: { ...account, passwordHash, debts: { create: debts.map(buildDebt) } } });
    console.log(`${account.email}: ${debts.length} debts`);
  }
}

try {
  await seed();
} finally {
  await prisma.$disconnect();
}
