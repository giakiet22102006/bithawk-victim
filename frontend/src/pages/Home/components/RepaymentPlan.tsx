import { useState } from 'react';
import Hawk from '@/components/Hawk';
import Container from '@/components/ui/Container';
import CountUp from '@/components/ui/CountUp';
import InView from '@/components/ui/InView';
import RangeField from '@/components/ui/RangeField';
import SectionTitle from '@/components/ui/SectionTitle';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { SAMPLE_DEBTS, SAMPLE_EXTRA, SAMPLE_MINIMUM_PLAN } from '@/constants/sampleFinance';
import { simulateRepayment } from '@/utils/finance';
import { formatMillions, formatMonths } from '@/utils/format';
import PayoffTrail from './PayoffTrail';

const STRATEGIES = [
  { id: 'avalanche', label: 'Ưu tiên lãi cao' },
  { id: 'snowball', label: 'Ưu tiên khoản nhỏ' },
] as const;

/** "8/2028" for the calendar month `months` from now. */
function formatMonthFromNow(months: number) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + months);
  return `${date.getMonth() + 1}/${date.getFullYear()}`;
}

export default function RepaymentPlan() {
  const [strategy, setStrategy] = useState<(typeof STRATEGIES)[number]['id']>('avalanche');
  const [extra, setExtra] = useState(SAMPLE_EXTRA);
  const plan = simulateRepayment(SAMPLE_DEBTS, extra, strategy);

  return (
    <section
      id="ke-hoach-tra-no"
      data-tone="ice"
      aria-labelledby="ke-hoach-tra-no-title"
      className="sky-morning relative overflow-hidden"
    >
      <Container className="relative z-10 pt-16 pb-6 sm:pt-20 xl:pointer-events-none xl:absolute xl:inset-x-0 xl:top-0 xl:pt-24">
        <InView className="rise pointer-events-auto xl:w-[28.5rem]">
          <SectionTitle id="ke-hoach-tra-no-title">Đỉnh núi là ngày bạn hết nợ</SectionTitle>
          <p className="mt-4 text-lg text-[#33426f]">Trả thêm một chút mỗi tháng, đường lên đỉnh ngắn lại thấy rõ.</p>
          <div data-tone="paper" className="shadow-float rounded-panel mt-7.5 p-5 sm:p-7">
            <SegmentedControl label="Cách trả nợ" options={STRATEGIES} value={strategy} onChange={setStrategy} />
            <div className="mt-5.5 [--color-line:var(--color-sky)]">
              <RangeField
                label="Trả thêm mỗi tháng"
                min={0}
                max={5_000_000}
                step={500_000}
                value={extra}
                format={(value) => (value === 0 ? 'Không trả thêm' : formatMillions(value))}
                onChange={setExtra}
              />
            </div>
            <dl className="border-line mt-3 grid grid-cols-2 gap-5 border-t pt-5">
              <div>
                <dt>Hết nợ sau</dt>
                <dd>
                  <span className="text-ink type-display block text-[1.7rem] leading-tight sm:text-[2.15rem]">
                    <CountUp value={plan.months} format={formatMonths} />
                  </span>
                  vào tháng {formatMonthFromNow(plan.months)}
                </dd>
              </div>
              <div>
                <dt>Tiền lãi bớt được</dt>
                <dd>
                  <span className="text-cobalt type-display block text-[1.7rem] leading-tight sm:text-[2.15rem]">
                    <CountUp value={SAMPLE_MINIMUM_PLAN.totalInterest - plan.totalInterest} format={formatMillions} />
                  </span>
                  so với trả tối thiểu
                </dd>
              </div>
            </dl>
          </div>
        </InView>
      </Container>
      <PayoffTrail months={plan.months} payoffs={plan.payoffs} />
      <Hawk
        shade="blue"
        className="animate-soar absolute top-[9%] right-[9%] hidden w-[13%] -rotate-14 drop-shadow-[0_18px_20px_rgb(17_35_90/0.3)] xl:block"
      />
    </section>
  );
}
