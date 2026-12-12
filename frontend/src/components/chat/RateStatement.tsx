import { calcDebtRates, getInstalment, type RateTerms } from '@/utils/finance';
import { formatAmount, formatMonths, formatPercent } from '@/utils/format';
import { getRateLines } from '@/utils/rateLines';
import { getTornEdge } from '@/utils/tornEdge';

const TORN_EDGE = getTornEdge(20, 8);

/** The home page's true-rate statement, at chat size. */
export default function RateStatement({ loan }: { loan: RateTerms }) {
  const lines = getRateLines(calcDebtRates(loan));
  const extras = [
    { title: 'Tính trên số vay ban đầu', points: lines.onOriginalAmount },
    { title: 'Phí trừ khi giải ngân', points: lines.upfrontFee },
    { title: 'Lãi kép theo tháng', points: lines.compounding },
  ];
  const rows = [
    { title: 'Lãi được quảng cáo', value: formatPercent(lines.advertised) },
    ...extras
      .filter(({ points }) => points > 0.05)
      .map(({ title, points }) => ({ title, value: `+ ${formatPercent(points)}` })),
    ...(loan.termMonths
      ? [{ title: 'Trả mỗi tháng', value: formatAmount(getInstalment({ ...loan, termMonths: loan.termMonths })) }]
      : []),
  ];

  return (
    <div className="bg-ice mt-3 rounded-t-[14px] px-4 pt-3.5 pb-5.5 text-sm" style={{ clipPath: TORN_EDGE }}>
      <p className="border-ink text-ink flex flex-wrap justify-between gap-2 border-b-2 pb-2 font-semibold">
        <span>Bảng kê lãi thật</span>
        <span className="tabular-nums">
          {formatAmount(loan.originalAmount)}
          {loan.termMonths ? `, ${formatMonths(loan.termMonths)}` : ''}
        </span>
      </p>
      <dl>
        {rows.map(({ title, value }) => (
          <div key={title} className="flex justify-between gap-3 border-b border-dashed border-[#c3d0ee] py-1.75">
            <dt>{title}</dt>
            <dd className="text-ink font-semibold whitespace-nowrap tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-ink mt-2.75 flex items-end justify-between gap-3 font-semibold">
        <span>
          Lãi bạn thực trả <span className="block">mỗi năm</span>
        </span>
        <span className="type-display bg-[linear-gradient(transparent_58%,#ffd48c_58%,#ffd48c_94%,transparent_94%)] px-1 text-[2rem] leading-none tabular-nums">
          {formatPercent(lines.effective)}
        </span>
      </p>
    </div>
  );
}
