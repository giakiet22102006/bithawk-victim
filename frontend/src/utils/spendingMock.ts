import type { SpendingCategory, Transaction, Wallet, WalletId } from '../types/spending';
import { toDateString } from './date.ts';

/* Made-up income and living costs, standing in until the spending module has a backend. */

/** The salary the amounts below are written for. Other incomes scale everything. */
export const MOCK_SALARY = 25_000_000;

/** Day, category, note, amount, wallet. `true` means the amount differs a little from month to month. */
type Row = [number, SpendingCategory, string, number, WalletId, boolean?];

const EVERY_MONTH: Row[] = [
  [3, 'home', 'Tiền thuê phòng', 4_500_000, 'bank'],
  [8, 'home', 'Tiền điện', 640_000, 'bank', true],
  [8, 'home', 'Tiền nước', 130_000, 'bank', true],
  [9, 'home', 'Internet', 220_000, 'bank'],
  [4, 'food', 'Đi chợ tuần', 620_000, 'cash', true],
  [11, 'food', 'Đi chợ tuần', 580_000, 'cash', true],
  [18, 'food', 'Đi chợ tuần', 650_000, 'cash', true],
  [25, 'food', 'Đi chợ tuần', 590_000, 'cash', true],
  [7, 'food', 'Cà phê với bạn', 145_000, 'momo', true],
  [14, 'food', 'Ăn tối cuối tuần', 480_000, 'momo', true],
  [22, 'food', 'Cơm trưa văn phòng', 520_000, 'momo', true],
  [5, 'move', 'Đổ xăng', 90_000, 'cash', true],
  [19, 'move', 'Đổ xăng', 90_000, 'cash', true],
  [11, 'move', 'Grab đi làm', 420_000, 'momo', true],
  [27, 'move', 'Gửi xe tháng', 150_000, 'cash'],
  [16, 'shop', 'Quần áo', 780_000, 'bank', true],
  [24, 'shop', 'Đồ dùng trong nhà', 360_000, 'momo', true],
  [12, 'health', 'Phòng tập', 450_000, 'bank'],
  [6, 'fun', 'Gói xem phim tháng', 180_000, 'bank'],
  [21, 'fun', 'Xem phim', 220_000, 'momo', true],
  [10, 'family', 'Gửi bố mẹ', 2_000_000, 'bank'],
];

/** Extra pay, by how many months ago. */
const SIDE_JOBS: Record<number, Row> = {
  0: [8, 'side', 'Thiết kế thêm', 1_500_000, 'bank'],
  1: [18, 'side', 'Thiết kế thêm', 2_000_000, 'bank'],
  2: [20, 'side', 'Thiết kế thêm', 3_000_000, 'bank'],
};

const VARIATION = [0.98, 1, 0.93, 1.05, 0.96, 1.02];

/** Six months of income and living costs up to today, without debt payments. */
export function buildMockTransactions(today: Date, salary: number): Transaction[] {
  const scale = salary / MOCK_SALARY;
  return VARIATION.flatMap((variation, monthsAgo) => {
    const rows: Row[] = [[1, 'salary', 'Lương tháng', MOCK_SALARY, 'bank'], ...EVERY_MONTH];
    if (SIDE_JOBS[monthsAgo]) rows.push(SIDE_JOBS[monthsAgo]);
    return rows
      .map(([day, category, note, amount, walletId, isVarying], index) => ({
        id: `mock-${monthsAgo}-${index}`,
        date: toDateString(new Date(today.getFullYear(), today.getMonth() - monthsAgo, day)),
        category,
        note,
        amount: Math.round((amount * scale * (isVarying ? variation : 1)) / 1000) * 1000,
        walletId,
      }))
      .filter(({ date }) => date <= toDateString(today));
  });
}

/** What the three sample wallets hold, given this month's money. */
export function buildMockWallets(
  { income, spent, debt }: { income: number; spent: number; debt: number },
  salary: number,
): Wallet[] {
  const scale = salary / MOCK_SALARY;
  const cash = Math.round(1_350_000 * scale);
  const momo = Math.round(2_180_000 * scale);
  const carried = Math.round(1_230_000 * scale);
  return [
    {
      id: 'bank',
      name: 'Tài khoản lương',
      note: 'Vietcombank, số đuôi 4821',
      balance: Math.max(0, carried + income - spent - debt - cash - momo),
    },
    { id: 'cash', name: 'Tiền mặt', note: 'Chi tiêu hằng ngày', balance: cash },
    { id: 'momo', name: 'Ví MoMo', note: 'Ví điện tử', balance: momo },
  ];
}
