import { useCallback, useEffect } from 'react';
import { logoutRequest, meRequest } from '@/api-requests/auth.requests';
import { sessionLoaded, userChanged } from '@/features/auth.slice';
import { useAppDispatch, useAppSelector } from './useRedux';

/** The signed-in user: undefined while checking, null for guests. */
export const useUser = () => useAppSelector((state) => state.auth.user);

/** Asks the server once who is signed in. If it cannot answer, the visitor browses as a guest. */
export function useLoadSession() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    meRequest()
      .catch(() => null)
      .then((user) => dispatch(sessionLoaded(user)));
  }, [dispatch]);
}

export function useLogout() {
  const dispatch = useAppDispatch();
  return useCallback(async () => {
    await logoutRequest();
    dispatch(userChanged(null));
  }, [dispatch]);
}
