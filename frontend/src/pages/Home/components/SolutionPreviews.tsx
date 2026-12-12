import { BellRing, Bike, CreditCard, Ellipsis, House, Utensils } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import CountUp from '@/components/ui/CountUp';
import InView from '@/components/ui/InView';
import SegmentedControl from '@/components/ui/SegmentedControl';
import {
  SAMPLE_COSTLIEST_DEBT,
  SAMPLE_DEBTS,
  SAMPLE_INCOME,
  SAMPLE_INTEREST,
  SAMPLE_REPAYMENT,
} from '@/constants/sampleFinance';
import { cn } from '@/lib/utils';
import { calcMonthlyInterest, simulateRepayment } from '@/utils/finance';
import { formatMillions, formatPercent } from '@/utils/format';

const NEXT_DUE = SAMPLE_DEBTS.reduce((first, debt) => (debt.dueDay < first.dueDay ? debt : first));

export function DebtPreview() {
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
      <p className="mt-5">
        Mỗi tháng trả {formatMillions(SAMPLE_REPAYMENT)}, trong đó{' '}
        <strong className="text-ink font-semibold">{formatMillions(SAMPLE_INTEREST)} là tiền lãi</strong>.
      </p>
      <div data-tone="ice" className="rounded-panel mt-6 flex items-start gap-4 p-5">
        <BellRing size={22} strokeWidth={1.75} aria-hidden className="text-accent mt-0.5 shrink-0" />
        <p>
          <span className="text-ink block font-semibold">{NEXT_DUE.name} đến hạn sau 3 ngày</span>
          Trả ít nhất {formatMillions(NEXT_DUE.minPayment)} trước ngày {NEXT_DUE.dueDay}.
        </p>
      </div>
    </>
  );
}

const SPENDING = [
  { icon: House, label: 'Nhà ở', amount: 4_500_000 },
  { icon: CreditCard, label: 'Trả nợ', amount: SAMPLE_REPAYMENT },
  { icon: Utensils, label: 'Ăn uống', amount: 3_600_000 },
  { icon: Bike, label: 'Đi lại', amount: 1_200_000 },
  { icon: Ellipsis, label: 'Khác', amount: 1_400_000 },
];

export function SpendingPreview() {
  const spent = SPENDING.reduce((sum, { amount }) => sum + amount, 0);
  return (
    <>
      <ul>
        {SPENDING.map(({ icon: Icon, label, amount }) => (
          <li key={label} className="border-line flex items-center gap-4 border-b py-3">
            <Icon size={20} strokeWidth={1.75} aria-hidden className="text-ink" />
            {label}
            <span className="text-ink ml-auto font-semibold tabular-nums">{formatMillions(amount)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex items-baseline justify-between gap-4">
        <span>Còn lại từ thu nhập {formatMillions(SAMPLE_INCOME)}</span>
        <span className="text-ink type-display text-3xl whitespace-nowrap">
          <CountUp value={SAMPLE_INCOME - spent} format={formatMillions} />
        </span>
      </p>
    </>
  );
}

const RISK_PROFILES = [
  { id: 'low', label: 'Thận trọng' },
  { id: 'medium', label: 'Cân bằng' },
  { id: 'high', label: 'Mạo hiểm' },
] as const;

type RiskProfile = (typeof RISK_PROFILES)[number]['id'];

const ASSETS: { label: string; weights: Record<RiskProfile, number> }[] = [
  { label: 'Tiết kiệm', weights: { low: 55, medium: 30, high: 10 } },
  { label: 'Vàng', weights: { low: 25, medium: 20, high: 15 } },
  { label: 'Trái phiếu', weights: { low: 15, medium: 15, high: 5 } },
  { label: 'Cổ phiếu', weights: { low: 5, medium: 30, high: 55 } },
  { label: 'Tiền số', weights: { low: 0, medium: 5, high: 15 } },
];

const formatWeight = (weight: number) => formatPercent(Math.round(weight));

export function AllocationPreview() {
  const [profile, setProfile] = useState<RiskProfile>('medium');
  return (
    <>
      <SegmentedControl label="Khẩu vị rủi ro" options={RISK_PROFILES} value={profile} onChange={setProfile} />
      <dl className="mt-5">
        {ASSETS.map(({ label, weights }) => (
          <div key={label} className="border-line flex items-baseline justify-between border-b py-2.5 last:border-0">
            <dt>{label}</dt>
            <dd className="text-ink type-display text-2xl">
              <CountUp value={weights[profile]} format={formatWeight} />
            </dd>
          </div>
        ))}
      </dl>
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
  const current = simulateRepayment(SAMPLE_DEBTS, 0, 'minimum');
  const faster = simulateRepayment(SAMPLE_DEBTS, ADVISOR_EXTRA, 'avalanche');
  return (
    <InView threshold={0.3} className="space-y-4">
      <Question>Khoản nào đang tốn tiền lãi nhất?</Question>
      <Answer className="delay-300">
        <strong className="text-ink font-semibold">{SAMPLE_COSTLIEST_DEBT.name}</strong>, khoảng{' '}
        {formatMillions(calcMonthlyInterest(SAMPLE_COSTLIEST_DEBT))} tiền lãi mỗi tháng trên dư nợ{' '}
        {formatMillions(SAMPLE_COSTLIEST_DEBT.balance)}.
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
