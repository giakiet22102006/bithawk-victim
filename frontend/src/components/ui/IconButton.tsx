import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

interface IconButtonProps extends ComponentProps<'button'> {
  icon: LucideIcon;
  /** Read out by screen readers and shown on hover. */
  label: string;
  iconSize?: number;
}

export default function IconButton({ icon: Icon, label, iconSize = 20, className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'hover:bg-ice hover:text-ink grid size-10 shrink-0 cursor-pointer place-items-center rounded-[11px] transition-colors duration-200',
        className,
      )}
      {...props}
    >
      <Icon size={iconSize} strokeWidth={1.75} aria-hidden />
    </button>
  );
}
