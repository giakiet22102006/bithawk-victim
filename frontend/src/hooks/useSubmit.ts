import { useState } from 'react';
import { userChanged } from '@/features/auth.slice';
import { getRequestError } from '@/utils/requestError';
import { useAppDispatch } from './useRedux';

const HTTP_UNAUTHORIZED = 401;

/** Runs one request at a time and keeps what went wrong. An expired session sends the user back to sign in. */
export function useSubmit() {
  const dispatch = useAppDispatch();
  const [isSending, setIsSending] = useState(false);
  const [failure, setFailure] = useState<string>();

  const submit = async (action: () => Promise<void>) => {
    if (isSending) return;
    setIsSending(true);
    setFailure(undefined);
    try {
      await action();
    } catch (error) {
      const { status, message } = getRequestError(error);
      if (status === HTTP_UNAUTHORIZED) dispatch(userChanged(null));
      else setFailure(message);
    } finally {
      setIsSending(false);
    }
  };

  return { isSending, failure, submit };
}
