import { Check } from 'lucide-react';
import { getDebtType } from '@/components/debts/debtTypes';
import PayButton from '@/components/debts/PayButton';
import Card from '@/components/ui/Card';
import IconChip from '@/components/ui/IconChip';
import ProgressBar from '@/components/ui/ProgressBar';
import Tag from '@/components/ui/Tag';
import { cn } from '@/lib/utils';
import { formatDay, parseDate } from '@/utils/date';
import type { MonthItem } from '@/utils/debts';
import { describeDue, isDueSoon } from '@/utils/dueText';
import { formatAmount } from '@/utils/format';

/** Every payment of this month: what is left, then what is done. */
export default function MonthList({ items }: { items: MonthItem[] }) {
  const total = items.reduce((sum, { amount }) => sum + amount, 0);
  const paid = items.filter(({ due }) => due.isPaid).reduce((sum, { amount }) => sum + amount, 0);

  return (
    <Card aria-labelledby="month-title">
      <div className="flex items-center justify-between gap-4">
        <h2 id="month-title" className="type-display text-xl leading-tight">
          Cần trả tháng này
        </h2>
        <p className="text-right text-[0.9375rem] tabular-nums">
          Đã trả <strong className="text-ink font-semibold">{formatAmount(paid)}</strong> trên{' '}
          <strong className="text-ink font-semibold whitespace-nowrap">{formatAmount(total)}</strong>
        </p>
      </div>
      {items.length === 0 && <p className="mt-4">Tháng này không có khoản nào đến hạn.</p>}
      <ProgressBar value={total ? paid / total : 1} className="mt-4 mb-1" />
      <ul className="divide-line divide-y tabular-nums">
        {items.map(({ debt, due, amount, extra }) => (
          <li key={debt.id} className="flex flex-wrap items-center gap-x-3.5 gap-y-2 py-4 last:pb-0 sm:flex-nowrap">
            <IconChip
              icon={due.isPaid ? Check : getDebtType(debt.type).icon}
              tone={due.isPaid ? 'green' : due.daysLeft < 0 ? 'red' : isDueSoon(due) ? 'warm' : 'sky'}
              size="ml"
            />
            <div className="min-w-0 flex-1">
              <p className="text-ink font-semibold break-words">{debt.name}</p>
              <p
                className={cn(
                  'text-[0.9375rem]',
                  !due.isPaid && due.daysLeft < 0 && 'text-danger font-semibold',
                  !due.isPaid && due.daysLeft >= 0 && isDueSoon(due) && 'font-semibold text-[#8a5200]',
                )}
              >
                {due.isPaid ? `Đã trả ngày ${formatDay(parseDate(debt.payments[0].paidOn))}` : describeDue(due)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-ink font-semibold whitespace-nowrap">{formatAmount(amount)}</p>
              {extra > 0 && <p className="text-[0.9375rem] max-sm:hidden">gồm {formatAmount(extra)} trả thêm</p>}
            </div>
            <div className="flex sm:min-w-27.5 sm:justify-end max-sm:w-full max-sm:pl-14.5">
              {due.isPaid ? (
                <Tag tone="green">Xong</Tag>
              ) : (
                <PayButton
                  debt={debt}
                  plannedAmount={amount}
                  variant={isDueSoon(due) ? 'primary' : 'secondary'}
                  className="max-sm:w-full"
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
