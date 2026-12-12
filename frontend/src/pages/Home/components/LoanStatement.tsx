import CountUp from '@/components/ui/CountUp';
import InView from '@/components/ui/InView';
import type { LoanCost, LoanOffer } from '@/utils/finance';
import { formatMillions, formatMonths, formatPercent } from '@/utils/format';

/** Round before subtracting, so the printed lines always add up to the printed total. */
const round = (rate: number) => Math.round(rate * 10) / 10;

const TEETH = 24;
/** Torn lower edge, like a till receipt. */
const TORN_EDGE = `polygon(0 0, 100% 0, ${Array.from({ length: TEETH + 1 }, (_, index) => {
  const x = 100 - (index * 100) / TEETH;
  return `${x}% ${index % 2 === 0 ? 'calc(100% - 12px)' : '100%'}`;
}).join(', ')})`;

export default function LoanStatement({ offer, cost }: { offer: LoanOffer; cost: LoanCost }) {
  const advertised = round(cost.advertisedAnnualRate);
  const declining = round(cost.decliningBalanceAnnualRate);
  const feeAdjusted = round(cost.feeAdjustedAnnualRate);
  const effective = round(cost.effectiveAnnualRate);

  const lines = [
    { title: 'Lãi được quảng cáo', note: 'Lãi mỗi tháng nhân với 12', value: formatPercent(advertised) },
    {
      title: 'Tính trên số vay ban đầu',
      note: 'Gốc giảm dần nhưng tiền lãi không giảm',
      value: `+ ${formatPercent(declining - advertised)}`,
    },
    {
      title: 'Phí trừ khi giải ngân',
      note: 'Bạn cầm về ít hơn số phải trả lãi',
      value: `+ ${formatPercent(feeAdjusted - declining)}`,
    },
    {
      title: 'Lãi kép theo tháng',
      note: 'Lãi tháng trước sinh lãi tháng sau',
      value: `+ ${formatPercent(effective - feeAdjusted)}`,
    },
  ];

  return (
    <InView className="rise delay-150">
      <div className="relative max-w-[34rem] rotate-1 drop-shadow-[0_30px_40px_rgb(3_8_28/0.45)] before:absolute before:inset-[0.9rem_-0.5rem_-0.1rem_0.9rem] before:rotate-4 before:rounded-2xl before:bg-[#7f9eec] before:opacity-45 sm:rotate-2">
        <div
          data-tone="paper"
          className="relative rounded-t-2xl px-5.5 pt-6.5 pb-11 sm:px-9.5 sm:pt-9 sm:pb-12.5"
          style={{ clipPath: TORN_EDGE }}
        >
          <div className="border-ink flex flex-wrap items-center justify-between gap-x-3 border-b-2 pb-5">
            <h3 className="type-display text-[1.3rem]">Bảng kê lãi thật</h3>
            <p className="tabular-nums">
              {formatMillions(offer.principal)}, {formatMonths(offer.months)}
            </p>
          </div>
          <dl>
            {lines.map(({ title, note, value }) => (
              <div key={title} className="flex justify-between gap-5.5 border-b border-dashed border-[#c3d0ee] py-4">
                <dt className="text-[0.9375rem] leading-normal">
                  <span className="text-ink block font-semibold">{title}</span>
                  {note}
                </dt>
                <dd className="text-ink text-lg font-semibold whitespace-nowrap tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-ink mt-5.5 flex items-end justify-between gap-4 font-semibold">
            <span>
              Lãi bạn thực trả <span className="block">mỗi năm</span>
            </span>
            <span className="type-display bg-[linear-gradient(transparent_58%,#ffd48c_58%,#ffd48c_94%,transparent_94%)] px-1.5 text-[2.7rem] leading-none sm:text-[3.6rem]">
              <CountUp from={advertised} value={effective} format={formatPercent} />
            </span>
          </p>
        </div>
      </div>
    </InView>
  );
}
