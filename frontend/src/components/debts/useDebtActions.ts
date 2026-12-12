import {
  createDebtRequest,
  deleteDebtRequest,
  payDebtRequest,
  updateDebtRequest,
  updateSettingsRequest,
} from '@/api-requests/debt.requests';
import { userChanged } from '@/features/auth.slice';
import { debtRemoved, debtSaved } from '@/features/debts.slice';
import { useAppDispatch } from '@/hooks/useRedux';
import type { UserSettings } from '@/types/auth';
import type { DebtInput, UserDebt } from '@/types/debt';

/** Changes on the server, then in the store. Each one throws the request error when it fails. */
export function useDebtActions() {
  const dispatch = useAppDispatch();
  const keep = (debt: UserDebt) => {
    dispatch(debtSaved(debt));
    return debt;
  };
  return {
    create: (input: DebtInput) => createDebtRequest(input).then(keep),
    update: (id: string, input: DebtInput) => updateDebtRequest(id, input).then(keep),
    pay: (id: string, payment: { amount?: number; paidOn: string }) => payDebtRequest(id, payment).then(keep),
    remove: (id: string) => deleteDebtRequest(id).then(() => void dispatch(debtRemoved(id))),
    updateSettings: (settings: Partial<UserSettings>) =>
      updateSettingsRequest(settings).then((user) => void dispatch(userChanged(user))),
  };
}
