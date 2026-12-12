import type { CSSProperties } from 'react';
import Container from '@/components/ui/Container';
import CountUp from '@/components/ui/CountUp';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import type { LoanCost } from '@/utils/finance';
import { formatPercent } from '@/utils/format';

/** Bars grow sideways on phones and upwards from `sm`, sized by the same --share. */
const BAR_SIZE = 'w-[calc(var(--share)*100%)] sm:h-[calc(var(--share)*15rem)] sm:w-full';

export default function HiddenCost({ cost }: { cost: LoanCost }) {
  const steps = [
    { rate: cost.advertisedAnnualRate, title: 'Quảng cáo', description: 'Lãi mỗi tháng nhân với 12.' },
    {
      rate: cost.decliningBalanceAnnualRate,
      title: 'Tính trên số vay ban đầu',
      description: 'Bạn trả bớt gốc mỗi tháng, nhưng tiền lãi không giảm theo.',
    },
    {
      rate: cost.feeAdjustedAnnualRate,
      title: 'Trừ phí khi giải ngân',
      description: 'Bạn cầm về ít hơn số tiền phải trả lãi.',
    },
    {
      rate: cost.effectiveAnnualRate,
      title: 'Lãi kép theo tháng',
      description: 'Lãi của tháng trước tiếp tục sinh lãi ở tháng sau.',
    },
  ];
  const advertised = formatPercent(cost.advertisedAnnualRate);
  const effective = formatPercent(cost.effectiveAnnualRate);
  const highest = Math.max(...steps.map(({ rate }) => rate), 1);

  return (
    <section data-tone="sky" aria-labelledby="chi-phi-an" className="py-20 sm:py-28">
      <Container>
        <InView className="rise">
          <SectionTitle id="chi-phi-an" className="max-w-4xl">
            {advertised === effective
              ? 'Khoản vay này không có chi phí ẩn'
              : `Vì sao ${advertised} thành ${effective}?`}
          </SectionTitle>
        </InView>
        <ol className="mt-12 grid gap-10 sm:mt-6 sm:grid-cols-4 sm:gap-3">
          {steps.map(({ rate, title, description }, index) => {
            const previous = index > 0 ? steps[index - 1].rate : rate;
            const added = Math.max(0, rate - previous);
            return (
              <li key={title}>
                <InView threshold={0.4}>
                  <div className="flex flex-col justify-end sm:h-80">
                    <span className="type-display text-ink text-4xl lg:text-5xl">
                      <CountUp value={rate} format={formatPercent} />
                    </span>
                    <div
                      aria-hidden
                      className={`wipe-x sm:wipe-y mt-3 flex h-5 sm:flex-col-reverse ${BAR_SIZE}`}
                      style={{ '--share': rate / highest, transitionDelay: `${index * 120}ms` } as CSSProperties}
                    >
                      <div className="bg-cobalt" style={{ flexGrow: rate - added }} />
                      <div className="bg-cost" style={{ flexGrow: added }} />
                    </div>
                  </div>
                  <h3 className="mt-5 text-lg leading-snug">{title}</h3>
                  <p className="mt-1.5 max-w-[30ch] sm:pr-3">{description}</p>
                  {index > 0 && (
                    <p className="text-ink mt-3 flex items-center gap-2 font-semibold">
                      <span aria-hidden className="bg-cost size-3" />
                      Cộng thêm {formatPercent(added)}
                    </p>
                  )}
                </InView>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
