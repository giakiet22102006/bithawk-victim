import type { AuthUser, UserSettings } from '@/types/auth';
import type { DebtInput, UserDebt } from '@/types/debt';
import { http } from '@/utils/axiosInstance';

/** The API allows at most this many debts per user, so one page holds them all. */
const ALL = 100;

export const listDebtsRequest = () =>
  http.get<{ items: UserDebt[] }>('/debts', { params: { limit: ALL } }).then(({ data }) => data.items);

export const createDebtRequest = (debt: DebtInput) =>
  http.post<{ debt: UserDebt }>('/debts', debt).then(({ data }) => data.debt);

export const updateDebtRequest = (id: string, debt: DebtInput) =>
  http.put<{ debt: UserDebt }>(`/debts/${id}`, debt).then(({ data }) => data.debt);

export const deleteDebtRequest = (id: string) => http.delete(`/debts/${id}`);

/** Without an amount the payment clears the debt. */
export const payDebtRequest = (id: string, payment: { amount?: number; paidOn: string }) =>
  http.post<{ debt: UserDebt }>(`/debts/${id}/payments`, payment).then(({ data }) => data.debt);

export const updateSettingsRequest = (settings: Partial<UserSettings>) =>
  http.patch<{ user: AuthUser }>('/users/me', settings).then(({ data }) => data.user);
