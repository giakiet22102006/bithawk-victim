import { CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import Container from '@/components/ui/Container';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import { SAMPLE_COSTLIEST_DEBT, SAMPLE_DEBTS, SAMPLE_INCOME, SAMPLE_REPAYMENT } from '@/constants/sampleFinance';
import { calcMonthlyInterest, simulateRepayment } from '@/utils/finance';
import { formatMillions, formatMonths, formatPercent } from '@/utils/format';

const [FIRST_DEBT] = SAMPLE_DEBTS;
const PLAN = simulateRepayment(SAMPLE_DEBTS, 1_000_000, 'avalanche');

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm">{label}</dt>
      <dd className="border-line text-ink rounded-control mt-1.5 border bg-white px-3.5 py-2.5 font-medium">{value}</dd>
    </div>
  );
}

function Finding({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="border-line border-b py-3 first:pt-0 last:border-0 last:pb-0">
      <dt className="text-sm">{label}</dt>
      <dd className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="text-ink text-lg font-semibold">{value}</span>
        {note}
      </dd>
    </div>
  );
}

const STEPS: { title: string; description: string; preview: ReactNode }[] = [
  {
    title: 'Nhập số liệu',
    description: 'Khai báo thu nhập, các khoản nợ và chi tiêu chính. Bạn chỉ cần hợp đồng vay hoặc sao kê gần nhất.',
    preview: (
      <dl className="grid grid-cols-2 gap-4">
        <Field label="Khoản nợ" value={FIRST_DEBT.name} />
        <Field label="Dư nợ" value={formatMillions(FIRST_DEBT.balance)} />
        <Field label="Lãi mỗi năm" value={formatPercent(FIRST_DEBT.annualRate)} />
        <Field label="Đến hạn" value={`Ngày ${FIRST_DEBT.dueDay}`} />
      </dl>
    ),
  },
  {
    title: 'Xem tình trạng',
    description: 'BitHawk tính lãi thực, tỷ lệ trả nợ trên thu nhập và chỉ ra khoản nào đang tốn kém nhất.',
    preview: (
      <dl>
        <Finding
          label="Trả nợ trên thu nhập"
          value={formatPercent((SAMPLE_REPAYMENT / SAMPLE_INCOME) * 100)}
          note="Dưới mức cảnh báo 35%"
        />
        <Finding
          label="Tốn lãi nhất"
          value={SAMPLE_COSTLIEST_DEBT.name}
          note={`${formatMillions(calcMonthlyInterest(SAMPLE_COSTLIEST_DEBT))} mỗi tháng`}
        />
      </dl>
    ),
  },
  {
    title: 'Chọn kế hoạch',
    description: 'So sánh các cách trả nợ, chọn một cách rồi theo dõi tiến độ và lời nhắc hằng tháng.',
    preview: (
      <div className="flex items-start gap-4">
        <CircleCheck size={26} strokeWidth={1.75} aria-hidden className="text-accent shrink-0" />
        <p>
          <span className="text-ink block text-lg font-semibold">Ưu tiên lãi cao</span>
          Trả thêm {formatMillions(1_000_000)} mỗi tháng, hết nợ sau {formatMonths(PLAN.months)}.
        </p>
      </div>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section
      id="cach-hoat-dong"
      data-tone="paper"
      aria-labelledby="cach-hoat-dong-title"
      className="pt-20 pb-12 sm:pt-28 sm:pb-20"
    >
      <Container>
        <InView className="rise">
          <SectionTitle id="cach-hoat-dong-title" className="max-w-xl">
            Ba bước để có một kế hoạch rõ ràng
          </SectionTitle>
        </InView>
        <ol className="mt-8 sm:mt-12">
          {STEPS.map(({ title, description, preview }, index) => (
            <li key={title} className="border-line border-b last:border-0">
              <InView className="rise grid items-center gap-x-16 gap-y-7 py-9 sm:py-12 lg:grid-cols-[1fr_29rem]">
                <div className="flex gap-6 sm:gap-10">
                  <span aria-hidden className="type-display text-accent w-8 text-5xl leading-none sm:w-12 sm:text-7xl">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="type-display text-2xl">{title}</h3>
                    <p className="mt-3 max-w-[46ch]">{description}</p>
                  </div>
                </div>
                <div data-tone="ice" className="rounded-panel p-6 sm:p-7">
                  {preview}
                </div>
              </InView>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
