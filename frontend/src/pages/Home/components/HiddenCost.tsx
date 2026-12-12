import Container from '@/components/ui/Container';
import CountUp from '@/components/ui/CountUp';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import type { LoanCost, LoanOffer } from '@/utils/finance';
import { formatMillions, formatMonths, formatPercent } from '@/utils/format';

/** Round before subtracting, so the printed lines always add up to the printed total. */
const round = (rate: number) => Math.round(rate * 10) / 10;

export default function HiddenCost({ offer, cost }: { offer: LoanOffer; cost: LoanCost }) {
  const advertised = round(cost.advertisedAnnualRate);
  const declining = round(cost.decliningBalanceAnnualRate);
  const feeAdjusted = round(cost.feeAdjustedAnnualRate);
  const effective = round(cost.effectiveAnnualRate);

  const extras = [
    {
      added: declining - advertised,
      title: 'Lãi tính trên số vay ban đầu',
      description: 'Bạn trả bớt gốc mỗi tháng, nhưng tiền lãi không giảm theo.',
    },
    {
      added: feeAdjusted - declining,
      title: 'Phí trừ khi giải ngân',
      description: 'Bạn cầm về ít hơn số tiền phải trả lãi.',
    },
    {
      added: effective - feeAdjusted,
      title: 'Lãi kép theo tháng',
      description: 'Lãi của tháng trước tiếp tục sinh lãi ở tháng sau.',
    },
  ];

  return (
    <section data-tone="sky" aria-labelledby="chi-phi-an" className="py-20 sm:py-28">
      <Container className="grid items-center gap-x-20 gap-y-10 lg:grid-cols-[1fr_37rem]">
        <InView className="rise">
          <SectionTitle id="chi-phi-an">
            {advertised === effective
              ? 'Khoản vay này không có chi phí ẩn'
              : `Vì sao ${formatPercent(advertised)} thành ${formatPercent(effective)}?`}
          </SectionTitle>
          <p className="mt-5 max-w-md text-lg">
            Con số quảng cáo chỉ là dòng đầu tiên. BitHawk liệt kê những dòng còn lại để bạn so sánh các khoản vay với
            nhau.
          </p>
        </InView>

        <InView threshold={0.25} data-tone="paper" className="rounded-panel overflow-hidden">
          <div className="px-6 pt-7 pb-3 sm:px-9 sm:pt-9">
            <p className="text-sm">
              Khoản vay {formatMillions(offer.principal)}, trả trong {formatMonths(offer.months)}
            </p>
            <dl className="mt-3">
              <div className="border-line flex items-baseline justify-between gap-6 border-b py-5">
                <dt className="text-ink text-lg font-semibold">Lãi được quảng cáo</dt>
                <dd className="text-ink text-xl font-semibold tabular-nums">{formatPercent(advertised)}</dd>
              </div>
              {extras.map(({ added, title, description }, index) => (
                <div
                  key={title}
                  className="rise border-line flex items-baseline justify-between gap-6 border-b border-dashed py-5 last:border-0"
                  style={{ transitionDelay: `${200 + index * 200}ms` }}
                >
                  <dt>
                    <span className="text-ink font-semibold">{title}</span>
                    <span className="mt-1 block text-[0.9375rem]">{description}</span>
                  </dt>
                  <dd className="text-ink text-xl font-semibold whitespace-nowrap tabular-nums">
                    + {formatPercent(added)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <p data-tone="night" className="flex items-center justify-between gap-6 px-6 py-6 sm:px-9">
            <span className="max-w-[12rem] text-lg leading-snug text-balance">Lãi bạn thực trả mỗi năm</span>
            <span className="type-display text-cost text-4xl sm:text-5xl">
              <CountUp from={advertised} value={effective} format={formatPercent} />
            </span>
          </p>
        </InView>
      </Container>
    </section>
  );
}
