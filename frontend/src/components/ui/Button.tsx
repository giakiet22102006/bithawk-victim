import { LoaderCircle } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { getButtonClass, type ButtonVariant } from './buttonStyles';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  /** Shown with a spinner instead of the children while the action runs. */
  busyLabel?: string;
}

export default function Button({ variant, busyLabel, className, children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      aria-disabled={Boolean(busyLabel)}
      className={cn(getButtonClass(variant, className), busyLabel && 'cursor-progress opacity-75')}
      {...props}
    >
      {busyLabel ? (
        <>
          <LoaderCircle size={20} aria-hidden className="animate-spin" />
          {busyLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
