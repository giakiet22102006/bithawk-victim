import { useId, useState, type FormEvent } from 'react';
import Button from '@/components/ui/Button';
import { useSubmit } from '@/hooks/useSubmit';
import { cn } from '@/lib/utils';
import { parseMillions, toMillionsText } from '@/utils/decimal';

/** The same ceiling as the server's. */
const MAX_AMOUNT = 1e12;

interface MoneyRowProps {
  title: string;
  note: string;
  /** Saved amount in VND, null when never entered. */
  value: number | null;
  /** Zero is a real answer for some amounts and not for others. */
  isZeroAllowed?: boolean;
  problem: string;
  onSave: (amount: number) => Promise<void>;
}

/** One amount of money, typed in millions, saved on its own. */
export default function MoneyRow({ title, note, value, isZeroAllowed, problem, onSave }: MoneyRowProps) {
  const id = useId();
  const [draft, setDraft] = useState<string>();
  const [isWrong, setIsWrong] = useState(false);
  const { isSending, failure, submit } = useSubmit();
  const text = draft ?? (value === null ? '' : toMillionsText(value));
  /* Anything typed that does not read back as the saved amount can be saved, mistakes included. */
  const isChanged = draft !== undefined && (parseMillions(draft) ?? Number.NaN) !== value;
  const error = isWrong ? problem : failure;

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!isChanged) return;
    const amount = parseMillions(text);
    if (amount === undefined || amount > MAX_AMOUNT || (amount === 0 && !isZeroAllowed)) return setIsWrong(true);
    void submit(async () => {
      await onSave(amount);
      setDraft(undefined);
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4.5 gap-y-3 px-4 py-4 sm:px-5.5">
      <p className="min-w-48 flex-1">
        <label htmlFor={id} className="text-ink block font-semibold">
          {title}
        </label>
        <span id={`${id}-note`} className="block text-[0.8438rem] leading-normal">
          {note}
        </span>
      </p>
      <form noValidate onSubmit={save} className="flex items-center gap-2">
        <span
          className={cn(
            'focus-within:ring-cobalt/15 flex h-11 w-38 items-center gap-1.5 rounded-xl border px-3.25 focus-within:ring-4',
            error ? 'border-danger' : 'border-field focus-within:border-cobalt',
          )}
        >
          <input
            id={id}
            inputMode="decimal"
            value={text}
            onChange={(event) => {
              setDraft(event.target.value);
              setIsWrong(false);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : `${id}-note`}
            className="text-ink w-full min-w-0 bg-transparent text-right font-semibold outline-none"
          />
          <span className="text-sm text-[#6b789f]">triệu</span>
        </span>
        {isChanged && (
          <Button
            type="submit"
            busyLabel={isSending ? 'Đang lưu' : undefined}
            className="animate-enter-pop min-h-11 rounded-xl px-4 shadow-none"
          >
            Lưu
          </Button>
        )}
      </form>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-danger w-full text-right text-[0.8438rem]">
          {error}
        </p>
      )}
    </div>
  );
}
