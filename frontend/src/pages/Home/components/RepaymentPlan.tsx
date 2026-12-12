import { useState } from 'react';
import RangeField from '@/components/ui/RangeField';
import Section from '@/components/ui/Section';
import { SAMPLE_DEBTS } from '@/constants/sampleFinance';
import { cn } from '@/lib/utils';
import { simulateRepayment } from '@/utils/finance';
import { formatMillions, formatMonths } from '@/utils/format';
import BalanceChart from './BalanceChart';

const STRATEGIES = [
  {
    id: 'avalanche',
    label: 'Ưu tiên lãi cao',
    hint: 'Avalanche: dồn tiền vào khoản có lãi cao nhất, tổng lãi thấp nhất.',
  },
  { id: 'snowball', label: 'Ưu tiên khoản nhỏ', hint: 'Snowball: tất toán khoản nhỏ nhất trước, sớm thấy kết quả.' },
] as const;

export default function RepaymentPlan() {
  const [strategyId, setStrategyId] = useState<(typeof STRATEGIES)[number]['id']>('avalanche');
  const [extra, setExtra] = useState(1_000_000);

  const minimum = simulateRepayment(SAMPLE_DEBTS, 0, 'minimum');
  const plans = STRATEGIES.map((strategy) => ({ ...strategy, ...simulateRepayment(SAMPLE_DEBTS, extra, strategy.id) }));
  const selected = plans.find((plan) => plan.id === strategyId) ?? plans[0];
  const rows = [{ ...minimum, id: 'minimum', label: 'Chỉ trả tối thiểu' }, ...plans];

  return (
    <Section
      id="ke-hoach-tra-no"
      className="bg-surface border-line border-y"
      title="So sánh kế hoạch trả nợ trước khi chọn"
      description={`Ví dụ với ba khoản nợ, tổng ${formatMillions(minimum.balances[0])}. Thay đổi số tiền trả thêm để xem thời gian và tiền lãi thay đổi ra sao.`}
    >
      <div className="border-line bg-canvas rounded-panel border">
        <div className="border-line grid gap-x-12 gap-y-6 border-b p-5 sm:p-8 md:grid-cols-2">
          <div>
            <div
              role="group"
              aria-label="Chiến lược trả nợ"
              className="border-line rounded-control grid grid-cols-2 border p-1"
            >
              {STRATEGIES.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === strategyId}
                  onClick={() => setStrategyId(id)}
                  className={cn(
                    'min-h-11 cursor-pointer rounded-[4px] px-2 text-sm font-medium transition-colors duration-200',
                    id === strategyId ? 'bg-accent text-white' : 'hover:text-ink',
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
            step={250_000}
            value={extra}
            format={(value) => (value === 0 ? 'Không trả thêm' : formatMillions(value))}
            onChange={setExtra}
          />
        </div>

        <div className="grid lg:grid-cols-[1fr_24rem]">
          <div className="border-line border-b p-5 sm:p-8 lg:border-r lg:border-b-0">
            <BalanceChart
              title="Dư nợ còn lại theo tháng"
              baseline={{ label: 'Chỉ trả tối thiểu', values: minimum.balances }}
              highlight={{ label: selected.label, values: selected.balances }}
            />
          </div>
          <div className="p-5 sm:p-8">
            <table className="w-full text-left text-sm">
              <caption className="text-ink mb-3 text-left text-base font-semibold">Kết quả</caption>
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
            <p className="mt-6 text-sm">Tiết kiệm so với chỉ trả tối thiểu</p>
            <p className="text-ink mt-1 text-3xl font-semibold tracking-tight">
              {formatMillions(minimum.totalInterest - selected.totalInterest)}
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
