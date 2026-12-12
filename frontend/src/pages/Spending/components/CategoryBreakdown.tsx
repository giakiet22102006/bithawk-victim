import Card from '@/components/ui/Card';
import ProgressBar from '@/components/ui/ProgressBar';
import { CATEGORY_NAMES } from '@/constants/spending';
import { cn } from '@/lib/utils';
import type { SpendingCategory } from '@/types/spending';
import { formatAmount } from '@/utils/format';
import type { getBreakdown } from '@/utils/spending';
import { CATEGORY_ICONS } from './categoryIcons';

function Change({ change }: { change?: number }) {
  const percent = change === undefined ? undefined : Math.round(change * 100);
  return (
    <span
      className={cn(
        'min-w-14.5 text-right text-[0.8125rem] font-normal text-[#6b789f]',
        percent !== undefined && percent > 0 && 'text-danger',
        percent !== undefined && percent < 0 && 'text-success',
      )}
    >
      {percent === undefined ? '' : percent === 0 ? 'như cũ' : `${percent > 0 ? '↑' : '↓'} ${Math.abs(percent)}%`}
    </span>
  );
}

interface CategoryBreakdownProps {
  rows: ReturnType<typeof getBreakdown>;
  /** What the changes are measured against. */
  note: string;
  selected?: SpendingCategory;
  onSelect: (category?: SpendingCategory) => void;
}

/** Money out by category. Pressing one shows only its transactions. */
export default function CategoryBreakdown({ rows, note, selected, onSelect }: CategoryBreakdownProps) {
  const largest = rows[0]?.amount ?? 1;
  return (
    <Card aria-labelledby="categories-title" className="animate-enter-rise [animation-delay:380ms]">
      <h2 id="categories-title" className="type-display text-xl leading-tight">
        Chi theo nhóm
      </h2>
      <p className="mt-0.5 mb-2 text-[0.8125rem]">{note}</p>
      <ul>
        {rows.map(({ category, amount, change }, index) => {
          const Icon = CATEGORY_ICONS[category];
          return (
            <li key={category}>
              <button
                type="button"
                aria-pressed={selected === category}
                onClick={() => onSelect(selected === category ? undefined : category)}
                className={cn(
                  'hover:bg-ice -mx-2 block w-[calc(100%+1rem)] cursor-pointer rounded-xl px-2 py-2.25 text-left',
                  selected === category && 'bg-ice',
                )}
              >
                <span className="text-ink flex items-center gap-2.5 font-medium">
                  <Icon size={20} strokeWidth={1.75} aria-hidden className="text-cobalt shrink-0" />
                  <span className="min-w-0">{CATEGORY_NAMES[category]}</span>
                  <span className="ml-auto font-semibold whitespace-nowrap tabular-nums">{formatAmount(amount)}</span>
                  <Change change={change} />
                </span>
                <ProgressBar value={amount / largest} enterDelay={500 + index * 60} className="mt-1.75 ml-7.5 h-1.75" />
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
