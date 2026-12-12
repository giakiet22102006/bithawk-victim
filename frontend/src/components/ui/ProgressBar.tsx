import { cn } from '@/lib/utils';

interface ProgressBarProps {
  /** 0-1, capped at full. */
  value: number;
  /** A limit drawn on the bar, 0-1. */
  mark?: number;
  isOverLimit?: boolean;
  className?: string;
}

/** Decorative: always print the value as text nearby. */
export default function ProgressBar({ value, mark, isOverLimit, className }: ProgressBarProps) {
  return (
    <div aria-hidden className={cn('relative h-2.25 rounded-full bg-[#e6edfc]', className)}>
      <div
        className={cn(
          'ease-glide h-full rounded-full transition-[width] duration-800',
          isOverLimit ? 'bg-danger' : 'bg-cobalt',
        )}
        style={{ width: `${Math.min(1, Math.max(0, value)) * 100}%` }}
      />
      {mark !== undefined && (
        <div className="bg-cost absolute -top-1 h-4.25 w-[3px] rounded-full" style={{ left: `${mark * 100}%` }} />
      )}
    </div>
  );
}
