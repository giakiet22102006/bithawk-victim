import Ridges from '@/components/Ridges';
import { NIGHT_FOOTHILLS } from '@/constants/scenery';
import type { DebtInput } from '@/types/debt';
import { neverEnds } from '@/utils/debts';
import { calcDebtRates, simulateRepayment } from '@/utils/finance';
import { formatAmount, formatMonths, formatPercent } from '@/utils/format';
import { getRateLines } from '@/utils/rateLines';

/** Below this, in percentage points, the advertised rate is close enough. */
const NOTABLE_GAP = 5;

function describe(input: DebtInput) {
  const rates = calcDebtRates(input);
  const { advertised, effective } = getRateLines(rates);
  const annualRate = rates.decliningBalanceAnnualRate;
  const plan = simulateRepayment([{ ...input, annualRate }], 0, 'minimum');
  const isEndless = input.balance > 0 && neverEnds(plan);
  const gap = effective - advertised;
  return {
    effective: formatPercent(effective),
    note: isEndless
      ? 'Mức trả này chưa đủ tiền lãi mỗi tháng, nên nợ sẽ không bao giờ hết. Hãy tăng số tiền trả.'
      : gap >= NOTABLE_GAP
        ? `Cao hơn quảng cáo ${formatPercent(gap).replace('%', '')} điểm phần trăm.`
        : 'Gần bằng con số được quảng cáo.',
    lines: [
      ['Lãi được quảng cáo', formatPercent(advertised)],
      ['Tiền lãi mỗi tháng', formatAmount((input.balance * annualRate) / 1200)],
      ['Hết nợ sau', isEndless ? 'Không bao giờ' : formatMonths(plan.months)],
    ],
  };
}

/** The true cost of the debt being typed in, updated with every key. */
export default function DebtPreview({ input }: { input?: DebtInput }) {
  const result = input && describe(input);
  return (
    <div
      data-tone="night"
      aria-live="polite"
      className="relative isolate overflow-hidden rounded-[18px] bg-[linear-gradient(#0c1a48,#1d3d92_62%,#5a80d8)] px-5 py-4.5 [--color-body:#c9d6fb] md:px-6 md:py-6.5"
    >
      <p>Lãi bạn thực trả mỗi năm</p>
      <p className="text-cost type-display text-[2.5rem] leading-tight tabular-nums md:text-[3.3rem]">
        {result?.effective ?? '…'}
      </p>
      <p className="mt-1.5">{result?.note ?? 'Nhập dư nợ, lãi và số tiền trả để xem kết quả.'}</p>
      {result && (
        <dl className="mt-6 hidden text-[0.9375rem] tabular-nums md:block">
          {result.lines.map(([label, value]) => (
            <div key={label} className="border-line flex justify-between gap-3 border-t py-2.5">
              <dt>{label}</dt>
              <dd className="text-ink font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Ridges {...NIGHT_FOOTHILLS} className="-z-10 hidden h-32 md:block" />
    </div>
  );
}
