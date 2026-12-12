import { Bell } from 'lucide-react';
import { Link } from 'react-router';
import { PATHS } from '@/constants/site';
import { cn } from '@/lib/utils';
import type { MonthItem } from '@/utils/debts';
import { describeDue, getDueTone } from '@/utils/dueText';
import { formatAmount } from '@/utils/format';
import HeaderMenu from './HeaderMenu';

const DOTS = { sky: 'bg-haze', warm: 'bg-cost', red: 'bg-danger' };

/** The bell: what is still to pay this month. */
export default function DueMenu({ items }: { items: MonthItem[] }) {
  return (
    <HeaderMenu
      label={`Kỳ sắp đến hạn, ${items.length} khoản`}
      className="grid size-10.5 place-items-center rounded-xl"
      trigger={
        <>
          <Bell size={20} strokeWidth={1.75} aria-hidden />
          {items.length > 0 && (
            <span className="bg-danger animate-enter-pop absolute top-1 right-1 grid h-4.25 min-w-4.25 place-items-center rounded-full text-[0.6875rem] font-semibold text-white shadow-[0_0_0_2px_#fff] [animation-delay:1500ms]">
              {items.length}
            </span>
          )}
        </>
      }
    >
      <h2 className="text-ink px-2.5 pt-2 pb-1.5 text-sm font-semibold">Kỳ sắp đến hạn</h2>
      {items.length === 0 && <p className="px-2.5 pb-2 text-sm">Tháng này không còn khoản nào phải trả.</p>}
      <ul>
        {items.map(({ debt, due, amount }) => (
          <li key={debt.id}>
            <Link to={`${PATHS.debts}/${debt.id}`} className="hover:bg-ice flex items-center gap-2.75 rounded-xl p-2.5">
              <span aria-hidden className={cn('size-2.25 shrink-0 rotate-45 rounded-xs', DOTS[getDueTone(due)])} />
              <span className="min-w-0 flex-1 leading-snug">
                <span className="text-ink block text-[0.9063rem] font-semibold break-words">{debt.name}</span>
                <span className="text-[0.8125rem]">{describeDue(due)}</span>
              </span>
              <span className="text-ink text-sm font-semibold whitespace-nowrap">{formatAmount(amount)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </HeaderMenu>
  );
}
