import { Link } from 'react-router';
import { getDebtType } from '@/components/debts/debtTypes';
import IconChip from '@/components/ui/IconChip';
import ProgressBar from '@/components/ui/ProgressBar';
import Tag from '@/components/ui/Tag';
import { PATHS } from '@/constants/site';
import { useToday } from '@/hooks/useToday';
import { cn } from '@/lib/utils';
import type { UserDebt } from '@/types/debt';
import { formatDay } from '@/utils/date';
import { getDue, getProgress, isCleared } from '@/utils/debts';
import { describeDue } from '@/utils/dueText';
import { calcDebtRates } from '@/utils/finance';
import { formatAmount, formatPercent } from '@/utils/format';

interface DebtCardProps {
  debt: UserDebt;
  isSelected: boolean;
  isPriority: boolean;
  isCostliest: boolean;
}

export default function DebtCard({ debt, isSelected, isPriority, isCostliest }: DebtCardProps) {
  const { icon, label } = getDebtType(debt.type);
  const due = getDue(debt, useToday());
  const progress = getProgress([debt]);
  return (
    <Link
      to={`${PATHS.debts}/${debt.id}`}
      aria-current={isSelected ? 'true' : undefined}
      data-tone="paper"
      className={cn(
        'shadow-card block rounded-[20px] border-2 px-4.5 py-4.5 transition-colors sm:px-6 sm:py-5.5',
        isSelected ? 'xl:border-cobalt border-transparent' : 'border-transparent hover:border-[#c6d5f8]',
      )}
    >
      <div className="flex items-center gap-3 sm:gap-3.5">
        <IconChip icon={icon} size="ml" />
        <div className="min-w-0 flex-1">
          <h2 className="type-display text-[1.0625rem] leading-snug break-words sm:text-[1.1875rem]">{debt.name}</h2>
          <p className="text-sm break-words sm:text-base">
            {debt.lender || (debt.name === label ? 'Chưa ghi bên cho vay' : label)}
          </p>
        </div>
        <div className="shrink-0 text-right tabular-nums">
          <p className="text-ink type-display text-xl leading-snug sm:text-2xl">{formatAmount(debt.balance)}</p>
          <p className="text-sm sm:text-base">
            Lãi thật {formatPercent(calcDebtRates(debt).effectiveAnnualRate)}
            <span className="max-sm:hidden"> mỗi năm</span>
          </p>
        </div>
      </div>
      <ProgressBar value={progress} className="mt-4.5 mb-2.5" />
      <div className="flex flex-wrap items-center gap-x-4.5 gap-y-2 text-[0.9375rem]">
        <span>Đã trả {formatPercent(Math.round(progress * 100))}</span>
        {isCleared(debt) ? (
          <Tag tone="green">Đã trả hết</Tag>
        ) : (
          <>
            <span className={!due.isPaid && due.daysLeft < 0 ? 'text-danger font-semibold' : undefined}>
              {due.isPaid ? `Kỳ tới ${formatDay(due.date)}` : describeDue(due)}
            </span>
            {(isPriority || isCostliest) && (
              <span className="sm:ml-auto">
                {isPriority ? <Tag>Nên trả thêm vào đây</Tag> : <Tag tone="warm">Tốn tiền lãi nhất</Tag>}
              </span>
            )}
          </>
        )}
      </div>
    </Link>
  );
}
