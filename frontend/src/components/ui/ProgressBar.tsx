import { cn } from '@/lib/utils';

interface ProgressBarProps {
  /** 0-1, capped at full. */
  value: number;
  /** A limit drawn on the bar, 0-1. */
  mark?: number;
  isOverLimit?: boolean;
  /** Grow from empty, after this many milliseconds. */
  enterDelay?: number;
  className?: string;
}

/** Decorative: always print the value as text nearby. */
export default function ProgressBar({ value, mark, isOverLimit, enterDelay, className }: ProgressBarProps) {
  return (
    <div aria-hidden className={cn('relative h-2.25 rounded-full bg-[#e6edfc]', className)}>
      <div
        className={cn(
          'ease-glide h-full rounded-full transition-[width] duration-800',
          isOverLimit ? 'bg-danger' : 'bg-cobalt',
          enterDelay !== undefined && 'animate-enter-grow',
        )}
        style={{ width: `${Math.min(1, Math.max(0, value)) * 100}%`, animationDelay: `${enterDelay}ms` }}
      />
      {mark !== undefined && (
        <div
          className={cn(
            'bg-cost absolute -top-1 h-4.25 w-[3px] rounded-full',
            enterDelay !== undefined && 'animate-enter-pop',
          )}
          style={{ left: `${mark * 100}%`, animationDelay: `${(enterDelay ?? 0) + 850}ms` }}
        />
      )}
    </div>
  );
}
