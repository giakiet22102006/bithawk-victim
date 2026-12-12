import type { Transaction } from '@/types/spending';
import { buildMockTransactions } from '@/utils/spendingMock';

/** Stands in for the spending API: sample income and living costs, answered the way a request would be. */
export const spendingRequest = async (today: Date, salary: number): Promise<Transaction[]> =>
  buildMockTransactions(today, salary);
