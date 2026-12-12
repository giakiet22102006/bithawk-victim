import { useEffect } from 'react';
import { listDebtsRequest } from '@/api-requests/debt.requests';
import { debtsLoaded } from '@/features/debts.slice';
import { useAppDispatch, useAppSelector } from './useRedux';
import { useSubmit } from './useSubmit';

/** The user's debts, undefined until loaded. */
export const useDebts = () => useAppSelector((state) => state.debts.items);

/** Loads the debts once. Returns what went wrong and a way to try again. */
export function useLoadDebts() {
  const dispatch = useAppDispatch();
  const { failure, submit } = useSubmit();
  const load = () => submit(async () => void dispatch(debtsLoaded(await listDebtsRequest())));

  useEffect(() => {
    void load();
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- once, when the app opens
  }, []);

  return { failure, reload: load };
}
