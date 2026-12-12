export type SpendingCategory =
  'home' | 'food' | 'move' | 'shop' | 'health' | 'fun' | 'family' | 'debt' | 'salary' | 'side';

export type WalletId = 'bank' | 'cash' | 'momo';

export interface Transaction {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  category: SpendingCategory;
  note: string;
  /** Whole VND, always positive: the category says which way it went. */
  amount: number;
  walletId: WalletId;
  /** Set on debt payments. */
  debtId?: string;
}

export interface Wallet {
  id: WalletId;
  name: string;
  note: string;
  balance: number;
}
