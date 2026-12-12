import type { ReactNode } from 'react';
import CountUp from '@/components/ui/CountUp';
import InView from '@/components/ui/InView';
import SplitBar from '@/components/ui/SplitBar';
import { SAMPLE_DEBTS, SAMPLE_INCOME } from '@/constants/sampleFinance';
import { cn } from '@/lib/utils';
import { simulateRepayment, type Debt } from '@/utils/finance';
import { formatMillions, formatPercent } from '@/utils/format';

const MONTHLY_REPAYMENT = SAMPLE_DEBTS.reduce((sum, debt) => sum + debt.minPayment, 0);
const monthlyInterest = (debt: Debt) => (debt.balance * debt.annualRate) / 1200;
const MONTHLY_INTEREST = SAMPLE_DEBTS.reduce((sum, debt) => sum + monthlyInterest(debt), 0);

export function DebtPreview() {
  const split = [
    { label: 'Vào gốc', value: MONTHLY_REPAYMENT - MONTHLY_INTEREST, className: 'bg-cobalt' },
    { label: 'Tiền lãi', value: MONTHLY_INTEREST, className: 'bg-cost' },
  ];
  return (
    <>
      <table className="w-full text-left">
        <thead className="text-sm">
          <tr className="border-line border-b">
            <th className="py-2 font-normal">Khoản nợ</th>
            <th className="py-2 text-right font-normal">Dư nợ</th>
            <th className="py-2 text-right font-normal">Lãi/năm</th>
            <th className="hidden py-2 text-right font-normal sm:table-cell">Đến hạn</th>
          </tr>
        </thead>
        <tbody className="text-ink tabular-nums">
          {SAMPLE_DEBTS.map((debt) => (
            <tr key={debt.name} className="border-line border-b">
              <th scope="row" className="py-3.5 font-medium">
                {debt.name}
              </th>
              <td className="py-3.5 text-right">{formatMillions(debt.balance)}</td>
              <td className="py-3.5 text-right">{formatPercent(debt.annualRate)}</td>
              <td className="hidden py-3.5 text-right sm:table-cell">Ngày {debt.dueDay}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-8 text-sm">Trả {formatMillions(MONTHLY_REPAYMENT)} tháng này, tiền đi đâu?</p>
      <SplitBar segments={split} className="mt-3" />
      <dl className="mt-3 flex justify-between gap-4 text-sm">
        {split.map(({ label, value }) => (
          <div key={label} className="flex flex-wrap gap-x-2">
            <dt>{label}</dt>
            <dd className="text-ink font-semibold tabular-nums">{formatMillions(value)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

const SPENDING = [
  { label: 'Nhà ở', amount: 4_500_000 },
  { label: 'Trả nợ', amount: MONTHLY_REPAYMENT },
  { label: 'Ăn uống', amount: 3_600_000 },
  { label: 'Khác', amount: 1_400_000 },
  { label: 'Đi lại', amount: 1_200_000 },
];

export function SpendingPreview() {
  const highest = Math.max(...SPENDING.map(({ amount }) => amount));
  const spent = SPENDING.reduce((sum, { amount }) => sum + amount, 0);
  return (
    <>
      <InView threshold={0.4}>
        <ul className="grid h-60 grid-cols-5 gap-2 text-center text-[0.8125rem] sm:gap-3">
          {SPENDING.map(({ label, amount }) => (
            <li key={label} className="flex flex-col justify-end">
              <span className="text-ink font-semibold tabular-nums">
                {formatMillions(amount).replace(' triệu', 'tr')}
              </span>
              <span aria-hidden className="wipe-y bg-cobalt mt-1.5" style={{ height: `${(amount / highest) * 75}%` }} />
              <span className="mt-2 whitespace-nowrap">{label}</span>
            </li>
          ))}
        </ul>
      </InView>
      <p className="border-line mt-6 flex items-baseline justify-between gap-4 border-t pt-5">
        <span>Còn lại từ thu nhập {formatMillions(SAMPLE_INCOME)}</span>
        <span className="text-ink type-display text-2xl whitespace-nowrap">
          <CountUp value={SAMPLE_INCOME - spent} format={formatMillions} />
        </span>
      </p>
    </>
  );
}

const ALLOCATION = [
  { label: 'Tiết kiệm', value: 35, className: 'bg-cobalt' },
  { label: 'Trái phiếu', value: 25, className: 'bg-cobalt/80' },
  { label: 'Cổ phiếu', value: 20, className: 'bg-cobalt/60' },
  { label: 'Vàng', value: 15, className: 'bg-cobalt/40' },
  { label: 'Tiền số', value: 5, className: 'bg-cobalt/25' },
];

export function AllocationPreview() {
  return (
    <>
      <p className="text-sm">Ví dụ cho khẩu vị thận trọng</p>
      <SplitBar segments={ALLOCATION} className="mt-3" />
      <ul className="mt-4">
        {ALLOCATION.map(({ label, value, className }) => (
          <li key={label} className="border-line flex items-center gap-3 border-b py-2.5 last:border-0">
            <span aria-hidden className={`size-3 ${className}`} />
            {label}
            <span className="text-ink ml-auto font-semibold tabular-nums">{formatPercent(value)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

const ADVISOR_EXTRA = 1_000_000;

interface MessageProps {
  className?: string;
  children: ReactNode;
}

function Question({ className, children }: MessageProps) {
  return (
    <p
      data-tone="cobalt"
      className={cn('rise text-ink rounded-panel ml-auto w-fit max-w-[85%] px-5 py-3.5', className)}
    >
      {children}
    </p>
  );
}

function Answer({ className, children }: MessageProps) {
  return (
    <div data-tone="night-raised" className={cn('rise rounded-panel w-fit max-w-[92%] p-5', className)}>
      {children}
    </div>
  );
}

export function AdvisorPreview() {
  const costliest = SAMPLE_DEBTS.reduce((top, debt) => (monthlyInterest(debt) > monthlyInterest(top) ? debt : top));
  const current = simulateRepayment(SAMPLE_DEBTS, 0, 'minimum');
  const faster = simulateRepayment(SAMPLE_DEBTS, ADVISOR_EXTRA, 'avalanche');
  return (
    <InView threshold={0.3} className="space-y-4">
      <Question>Khoản nào đang tốn tiền lãi nhất?</Question>
      <Answer className="delay-300">
        <strong className="text-ink font-semibold">{costliest.name}</strong>, khoảng{' '}
        {formatMillions(monthlyInterest(costliest))} tiền lãi mỗi tháng trên dư nợ {formatMillions(costliest.balance)}.
      </Answer>
      <Question className="delay-700">
        Nếu mỗi tháng trả thêm {formatMillions(ADVISOR_EXTRA)} thì bao giờ tôi hết nợ?
      </Question>
      <Answer className="delay-1000">
        <p>
          Bạn sẽ hết nợ sau <strong className="text-ink font-semibold">{faster.months} tháng</strong>, sớm hơn{' '}
          {current.months - faster.months} tháng so với chỉ trả tối thiểu. Ưu tiên {SAMPLE_DEBTS[0].name.toLowerCase()}{' '}
          trước sẽ bớt được khoảng{' '}
          <strong className="text-ink font-semibold">
            {formatMillions(current.totalInterest - faster.totalInterest)}
          </strong>{' '}
          tiền lãi.
        </p>
        <p className="border-line mt-4 border-t pt-4 text-sm">Kế hoạch này chỉ được lưu khi bạn xác nhận.</p>
      </Answer>
    </InView>
  );
}
