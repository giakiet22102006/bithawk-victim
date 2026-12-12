import { cn } from '@/lib/utils';

interface MeterProps {
  /** Share of the track to fill, 0-100. */
  percent: number;
  muted?: boolean;
  className?: string;
}

/** Decorative bar: always show the value as text next to it. */
export default function Meter({ percent, muted, className }: MeterProps) {
  return (
    <div aria-hidden className={cn('bg-line/60 h-2 overflow-hidden rounded-r-[4px]', className)}>
      <div
        className={cn('h-full rounded-r-[4px] transition-[width] duration-200', muted ? 'bg-mark-muted' : 'bg-accent')}
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}
