import { Bike, CreditCard, Ellipsis, House, Utensils, type LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import CountUp from '@/components/ui/CountUp';
import IconChip from '@/components/ui/IconChip';
import { SAMPLE_INCOME, SAMPLE_REPAYMENT } from '@/constants/sampleFinance';
import { formatMillions } from '@/utils/format';

const SPENDING: { icon: LucideIcon; tone?: ComponentProps<typeof IconChip>['tone']; label: string; amount: number }[] =
  [
    { icon: House, label: 'Nhà ở', amount: 4_500_000 },
    { icon: CreditCard, tone: 'night', label: 'Trả nợ', amount: SAMPLE_REPAYMENT },
    { icon: Utensils, tone: 'warm', label: 'Ăn uống', amount: 3_600_000 },
    { icon: Bike, label: 'Đi lại', amount: 1_200_000 },
    { icon: Ellipsis, label: 'Khác', amount: 1_400_000 },
  ];

const LEFT_OVER = SPENDING.reduce((left, { amount }) => left - amount, SAMPLE_INCOME);

export default function SpendingPreview() {
  return (
    <>
      <ul className="mt-5.5">
        {SPENDING.map(({ icon, tone, label, amount }) => (
          <li key={label} className="border-line text-ink flex items-center gap-3.5 border-b py-2.5 font-medium">
            <IconChip icon={icon} tone={tone} />
            {label}
            <span className="ml-auto font-semibold tabular-nums">{formatMillions(amount)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-auto flex items-baseline justify-between gap-4 pt-5">
        Còn lại tháng này
        <span className="text-ink type-display text-[1.9rem]">
          <CountUp value={LEFT_OVER} format={formatMillions} />
        </span>
      </p>
    </>
  );
}
