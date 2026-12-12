import { useState, type FormEvent } from 'react';
import { userChanged } from '@/features/auth.slice';
import type { AuthUser } from '@/types/auth';
import { getRequestError } from '@/utils/requestError';
import { useAppDispatch } from './useRedux';

type Rules<Field extends string> = Record<Field, (value: string) => string | undefined>;

/**
 * Submit flow shared by sign-in and sign-up: check every field, focus the first mistake, send, then sign the user in.
 * Inputs stay uncontrolled; their names must match the rules.
 */
export function useAuthForm<Field extends string>(
  rules: Rules<Field>,
  send: (values: Record<Field, string>) => Promise<AuthUser>,
) {
  const dispatch = useAppDispatch();
  const [phase, setPhase] = useState<'editing' | 'sending' | 'done'>('editing');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [failure, setFailure] = useState<ReturnType<typeof getRequestError>>();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phase !== 'editing') return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const fields = Object.keys(rules) as Field[];
    const values = Object.fromEntries(fields.map((field) => [field, String(data.get(field) ?? '')])) as Record<
      Field,
      string
    >;

    const found: Partial<Record<Field, string>> = {};
    for (const field of fields) found[field] = rules[field](values[field]);
    setErrors(found);
    setFailure(undefined);
    const firstMistake = fields.find((field) => found[field]);
    if (firstMistake) {
      form.querySelector<HTMLInputElement>(`[name="${firstMistake}"]`)?.focus();
      return;
    }

    setPhase('sending');
    try {
      dispatch(userChanged(await send(values)));
      setPhase('done');
    } catch (error) {
      setFailure(getRequestError(error));
      setPhase('editing');
    }
  };

  /** A field that was marked wrong is checked again as the user types, so the error leaves once it is fixed. */
  const getFieldProps = (field: Field) => ({
    name: field,
    error: errors[field],
    onInput: ({ currentTarget }: FormEvent<HTMLInputElement>) => {
      if (errors[field]) setErrors({ ...errors, [field]: rules[field](currentTarget.value) });
    },
  });

  return { phase, failure, onSubmit, getFieldProps };
}
