import { cn } from '@/lib/utils';
import InView from './InView';

interface SplitBarProps {
  segments: { label: string; value: number; className: string }[];
  className?: string;
}

/** Decorative part-to-whole bar: always list the values as text next to it. */
export default function SplitBar({ segments, className }: SplitBarProps) {
  return (
    <InView aria-hidden className={cn('h-12', className)}>
      <div className="wipe-x flex h-full gap-0.5">
        {segments.map(({ label, value, className: color }) => (
          <div key={label} className={color} style={{ flexGrow: value, flexBasis: 0 }} />
        ))}
      </div>
    </InView>
  );
}
