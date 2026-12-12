import { useState } from 'react';
import CountUp from '@/components/ui/CountUp';
import Container from '@/components/ui/Container';
import InView from '@/components/ui/InView';
import RangeField from '@/components/ui/RangeField';
import SectionTitle from '@/components/ui/SectionTitle';
import { SAMPLE_DEBTS } from '@/constants/sampleFinance';
import { cn } from '@/lib/utils';
import { simulateRepayment } from '@/utils/finance';
import { formatMillions, formatMonths } from '@/utils/format';
import BalanceChart from './BalanceChart';

const STRATEGIES = [
  { id: 'avalanche', label: 'Ưu tiên lãi cao', hint: 'Dồn tiền vào khoản có lãi cao nhất, tổng lãi thấp nhất.' },
  { id: 'snowball', label: 'Ưu tiên khoản nhỏ', hint: 'Tất toán khoản nhỏ nhất trước, sớm thấy kết quả.' },
] as const;

export default function RepaymentPlan() {
  const [strategyId, setStrategyId] = useState<(typeof STRATEGIES)[number]['id']>('avalanche');
  const [extra, setExtra] = useState(1_000_000);

  const minimum = simulateRepayment(SAMPLE_DEBTS, 0, 'minimum');
  const plans = STRATEGIES.map((strategy) => ({ ...strategy, ...simulateRepayment(SAMPLE_DEBTS, extra, strategy.id) }));
  const selected = plans.find((plan) => plan.id === strategyId) ?? plans[0];
  const rows = [{ ...minimum, id: 'minimum', label: 'Chỉ trả tối thiểu' }, ...plans];

  return (
    <section id="ke-hoach-tra-no" data-tone="night" aria-labelledby="ke-hoach-tra-no-title" className="py-20 sm:py-28">
      <Container>
        <InView className="rise grid items-end gap-x-16 gap-y-8 lg:grid-cols-[1fr_auto]">
          <div>
            <SectionTitle id="ke-hoach-tra-no-title" className="max-w-2xl">
              Trả thêm một chút, bớt đi nhiều tháng nợ
            </SectionTitle>
            <p className="mt-5 max-w-xl text-lg">
              Ba khoản nợ tổng {formatMillions(minimum.balances[0])}. Thay đổi số tiền trả thêm để xem kết quả khác đi
              thế nào.
            </p>
          </div>
          <p className="lg:text-right">
            <span className="block">Tiền lãi bớt được</span>
            <span className="text-ink type-display block text-5xl leading-tight sm:text-7xl sm:leading-[1.15]">
              <CountUp value={minimum.totalInterest - selected.totalInterest} format={formatMillions} />
            </span>
          </p>
        </InView>

        <div className="mt-12 grid gap-x-16 gap-y-12 sm:mt-16 lg:grid-cols-[21rem_1fr]">
          <div className="flex flex-col gap-8">
            <div>
              <div
                role="group"
                aria-label="Cách trả nợ"
                className="border-line rounded-control grid grid-cols-2 gap-1 border p-1"
              >
                {STRATEGIES.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={id === strategyId}
                    onClick={() => setStrategyId(id)}
                    className={cn(
                      'min-h-11 cursor-pointer rounded-[2px] px-2 text-sm font-medium transition-colors duration-200',
                      id === strategyId ? 'bg-action text-on-action' : 'hover:text-ink',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm">{selected.hint}</p>
            </div>
            <RangeField
              label="Trả thêm mỗi tháng"
              min={0}
              max={5_000_000}
              step={500_000}
              value={extra}
              format={(value) => (value === 0 ? 'Không trả thêm' : formatMillions(value))}
              onChange={setExtra}
            />
            <table className="w-full text-left text-sm">
              <caption className="sr-only">So sánh thời gian hết nợ và tổng tiền lãi</caption>
              <thead>
                <tr className="border-line border-b">
                  <th className="py-2 font-normal">Kế hoạch</th>
                  <th className="py-2 text-right font-normal">Hết nợ sau</th>
                  <th className="py-2 text-right font-normal">Tổng lãi</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className={cn('border-line border-b', row.id === strategyId && 'text-ink font-semibold')}
                  >
                    <th scope="row" className="py-3.5 [font-weight:inherit]">
                      {row.label}
                    </th>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">{formatMonths(row.months)}</td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">{formatMillions(row.totalInterest)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <BalanceChart
            title="Dư nợ còn lại theo tháng"
            baseline={{ label: 'Chỉ trả tối thiểu', values: minimum.balances }}
            highlight={{ label: selected.label, values: selected.balances }}
          />
        </div>
      </Container>
    </section>
  );
}
