import { cn } from '@/lib/utils';

interface SplitBarProps {
  segments: { label: string; value: number; className: string }[];
  className?: string;
}

/** Decorative part-to-whole bar: always list the values as text next to it. */
export default function SplitBar({ segments, className }: SplitBarProps) {
  return (
    <div aria-hidden className={cn('flex h-12 gap-0.5', className)}>
      {segments.map(({ label, value, className: color }) => (
        <div key={label} className={color} style={{ flexGrow: value, flexBasis: 0 }} />
      ))}
    </div>
  );
}
