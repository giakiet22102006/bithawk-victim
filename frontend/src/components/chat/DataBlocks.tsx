import { cn } from '@/lib/utils';
import type { Block } from '@/types/chat';
import { formatAmount } from '@/utils/format';

type Items<Type extends Block['type']> = Extract<Block, { type: Type }> extends { items: infer List } ? List : never;

const BOX = 'border-line animate-enter-rise mt-3 rounded-2xl border px-4 py-3.5';

/** Amounts side by side; the largest stands out. */
export function BarsBlock({ items }: { items: Items<'bars'> }) {
  const largest = Math.max(1, ...items.map(({ amount }) => amount));
  return (
    <ul className={BOX}>
      {items.map(({ label, amount }, index) => (
        <li
          key={label}
          className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)_auto] items-center gap-2.5 py-1 text-sm sm:grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)_auto]"
        >
          <span className="text-ink truncate">{label}</span>
          <span aria-hidden className="h-2.25 overflow-hidden rounded-full bg-[#e6edfc]">
            <span
              className={cn('animate-enter-grow block h-full rounded-full', index === 0 ? 'bg-cost' : 'bg-haze')}
              style={{ width: `${(amount / largest) * 100}%`, animationDelay: `${200 + index * 100}ms` }}
            />
          </span>
          <span className="text-ink font-semibold whitespace-nowrap tabular-nums">{formatAmount(amount)}</span>
        </li>
      ))}
    </ul>
  );
}

export function RowsBlock({ items }: { items: Items<'rows'> }) {
  return (
    <ul className={cn(BOX, 'divide-line divide-y divide-dashed py-1')}>
      {items.map(({ label, note, amount }) => (
        <li key={label} className="flex justify-between gap-3 py-2 text-[0.9063rem]">
          <span className="text-ink min-w-0">
            {label}
            <span className="text-body block text-[0.8125rem]">{note}</span>
          </span>
          <span className="text-ink font-semibold whitespace-nowrap tabular-nums">{formatAmount(amount)}</span>
        </li>
      ))}
    </ul>
  );
}

export function FigureBlock({ title, note }: { title: string; note: string }) {
  return (
    <div className={BOX}>
      <p className="type-display text-ink text-[2rem] leading-tight">{title}</p>
      <p>{note}</p>
    </div>
  );
}
