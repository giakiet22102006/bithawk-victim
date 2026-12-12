import { Circle, CircleCheck, Flame } from 'lucide-react';
import type { ReactNode } from 'react';
import Container from '@/components/ui/Container';
import IconChip from '@/components/ui/IconChip';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import {
  SAMPLE_COSTLIEST_DEBT,
  SAMPLE_DEBTS,
  SAMPLE_EXTRA,
  SAMPLE_INCOME,
  SAMPLE_MINIMUM_PLAN,
  SAMPLE_PLAN,
  SAMPLE_REPAYMENT,
  SAMPLE_SAVED_INTEREST,
} from '@/constants/sampleFinance';
import { cn } from '@/lib/utils';
import { calcMonthlyInterest, simulateRepayment } from '@/utils/finance';
import { formatMillions, formatMonths, formatPercent } from '@/utils/format';

const [FIRST_DEBT] = SAMPLE_DEBTS;
const DEBT_RATIO = (SAMPLE_REPAYMENT / SAMPLE_INCOME) * 100;
const WARNING_RATIO = 35;
const SNOWBALL_PLAN = simulateRepayment(SAMPLE_DEBTS, SAMPLE_EXTRA, 'snowball');

const PLANS = [
  {
    name: 'Ưu tiên lãi cao',
    result: `${formatMonths(SAMPLE_PLAN.months)}, bớt ${formatMillions(SAMPLE_SAVED_INTEREST)}`,
    isChosen: true,
  },
  {
    name: 'Ưu tiên khoản nhỏ',
    result: `${formatMonths(SNOWBALL_PLAN.months)}, bớt ${formatMillions(SAMPLE_MINIMUM_PLAN.totalInterest - SNOWBALL_PLAN.totalInterest)}`,
  },
  { name: 'Chỉ trả tối thiểu', result: formatMonths(SAMPLE_MINIMUM_PLAN.months) },
];

function Field({ label, value, isFocused }: { label: string; value: string; isFocused?: boolean }) {
  return (
    <div className="mt-3">
      <p className="text-[0.8125rem]">{label}</p>
      <p
        className={cn(
          'text-ink mt-0.5 rounded-[10px] border px-3 py-2 font-medium',
          isFocused ? 'border-cobalt ring-cobalt/15 ring-3' : 'border-[#cbd8f5]',
        )}
      >
        {value}
      </p>
    </div>
  );
}

const STEPS: { title: string; description: string; backdrop: string; screenTitle: string; screen: ReactNode }[] = [
  {
    title: 'Nhập khoản nợ',
    description: 'Chỉ cần hợp đồng vay hoặc sao kê gần nhất. Không cần mật khẩu ngân hàng.',
    backdrop: 'from-[#e6eefd] to-[#cbdafb]',
    screenTitle: 'Thêm khoản nợ',
    screen: (
      <>
        <Field label="Tên khoản nợ" value={FIRST_DEBT.name} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Dư nợ" value={formatMillions(FIRST_DEBT.balance)} isFocused />
          <Field label="Lãi mỗi năm" value={formatPercent(FIRST_DEBT.annualRate)} />
        </div>
        <Field label="Ngày đến hạn" value={`Ngày ${FIRST_DEBT.dueDay} hằng tháng`} />
      </>
    ),
  },
  {
    title: 'Xem tình trạng',
    description: 'Biết lãi thật, mức an toàn và khoản nào đang tốn kém nhất.',
    backdrop: 'from-[#ffefd6] to-[#ffd9a0]',
    screenTitle: 'Sức khoẻ tài chính',
    screen: (
      <>
        <p className="mt-3">Trả nợ trên thu nhập</p>
        <p className="text-ink type-display text-[3.1rem] leading-tight">{formatPercent(DEBT_RATIO)}</p>
        <div aria-hidden className="relative mt-3 mb-2 h-3 rounded-full bg-[#e3ebfb]">
          <div className="bg-cobalt h-full rounded-full" style={{ width: `${DEBT_RATIO}%` }} />
          <div className="bg-cost absolute -top-1.5 h-6 w-[3px] rounded-full" style={{ left: `${WARNING_RATIO}%` }} />
        </div>
        <p>Dưới mức cảnh báo {formatPercent(WARNING_RATIO)}</p>
        <div className="border-line mt-3 flex items-center gap-3 rounded-[13px] border px-3.5 py-3">
          <IconChip icon={Flame} tone="warm" />
          <p>
            <span className="text-ink block font-semibold">{SAMPLE_COSTLIEST_DEBT.name} tốn nhất</span>
            {formatMillions(calcMonthlyInterest(SAMPLE_COSTLIEST_DEBT))} tiền lãi mỗi tháng
          </p>
        </div>
      </>
    ),
  },
  {
    title: 'Chọn kế hoạch',
    description: 'Chọn một cách trả, rồi theo dõi tiến độ và lời nhắc mỗi tháng.',
    backdrop: 'from-[#3560dc] to-[#1c3b98]',
    screenTitle: 'Chọn kế hoạch',
    screen: PLANS.map(({ name, result, isChosen }) => {
      const Icon = isChosen ? CircleCheck : Circle;
      return (
        <div
          key={name}
          className={cn(
            'mt-3 flex items-center gap-3 rounded-[13px] border px-3.5 py-3',
            isChosen ? 'border-cobalt bg-ice ring-cobalt ring-1' : 'border-line',
          )}
        >
          <Icon size={24} strokeWidth={1.75} aria-hidden className="text-cobalt shrink-0" />
          <p>
            <span className="text-ink block font-semibold">{name}</span>
            {result}
          </p>
        </div>
      );
    }),
  },
];

export default function HowItWorks() {
  return (
    <section
      id="cach-hoat-dong"
      data-tone="paper"
      aria-labelledby="cach-hoat-dong-title"
      className="pt-12 pb-20 sm:pt-16 sm:pb-28"
    >
      <Container>
        <InView className="rise">
          <SectionTitle id="cach-hoat-dong-title" className="text-center">
            Ba bước, khoảng năm phút
          </SectionTitle>
        </InView>
        <ol className="mx-auto mt-12 grid max-w-lg gap-x-8.5 gap-y-12 sm:mt-14 lg:max-w-none lg:grid-cols-3">
          {STEPS.map(({ title, description, backdrop, screenTitle, screen }, index) => (
            <li key={title}>
              <InView className="rise" style={{ transitionDelay: `${index * 120}ms` }}>
                <div
                  className={cn(
                    'rounded-panel h-87 overflow-hidden bg-linear-160 px-6.5 pt-6.5 sm:px-9.5 sm:pt-9.5 lg:px-6.5 xl:px-9.5',
                    backdrop,
                  )}
                >
                  <div
                    data-tone="paper"
                    className="min-h-full rounded-t-[18px] px-6 pt-5.5 text-[0.9063rem] leading-relaxed shadow-[0_24px_50px_-16px_rgb(11_20_51/0.35)]"
                  >
                    <p className="text-ink text-[1.0625rem] font-semibold">{screenTitle}</p>
                    {screen}
                  </div>
                </div>
                <h3 className="type-display mt-7 flex items-center gap-3.5 text-2xl">
                  <span
                    aria-hidden
                    className="bg-night grid size-9 shrink-0 place-items-center rounded-full text-[1.0625rem] text-white"
                  >
                    {index + 1}
                  </span>
                  {title}
                </h3>
                <p className="mt-2.5">{description}</p>
              </InView>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
