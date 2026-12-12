import { CircleAlert } from 'lucide-react';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface TextFieldProps extends ComponentProps<'input'> {
  label: string;
  error?: string;
  /** Help below the input, replaced by the error when there is one. */
  hint?: ReactNode;
  /** A control inside the right edge of the input. */
  trailing?: ReactNode;
}

export default function TextField({ label, error, hint, trailing, className, ...props }: TextFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div>
      <label htmlFor={id} className="text-ink block text-[0.9375rem] font-semibold">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? noteId : undefined}
          className={cn(
            'rounded-control text-ink placeholder:text-placeholder short:h-12.5 block h-13.5 w-full border bg-white px-4 text-base transition-[border-color,box-shadow] duration-200 outline-none focus:ring-4',
            error
              ? 'border-danger focus:ring-danger/15'
              : 'focus:border-cobalt focus:ring-cobalt/15 border-field hover:border-[#8ea3d6]',
            trailing && 'pr-14',
            className,
          )}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-1 grid place-items-center">{trailing}</div>}
      </div>
      <div id={noteId} aria-live="polite">
        {error ? (
          <p className="text-danger mt-2 flex items-start gap-1.5 text-[0.9063rem] leading-normal">
            <CircleAlert size={17} aria-hidden className="mt-0.5 shrink-0" />
            {error}
          </p>
        ) : (
          hint
        )}
      </div>
    </div>
  );
}
