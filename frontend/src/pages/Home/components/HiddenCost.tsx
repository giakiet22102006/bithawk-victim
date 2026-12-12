import type { CSSProperties } from 'react';
import Container from '@/components/ui/Container';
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
    <section data-tone="cost" aria-labelledby="chi-phi-an" className="py-20 sm:py-28">
      <Container>
        <SectionTitle id="chi-phi-an" className="max-w-4xl">
          {advertised === effective ? 'Khoản vay này không có chi phí ẩn' : `Vì sao ${advertised} thành ${effective}?`}
        </SectionTitle>
        <ol className="mt-12 grid gap-10 sm:mt-6 sm:grid-cols-4 sm:gap-3">
          {steps.map(({ rate, title, description }, index) => {
            const previous = index > 0 ? steps[index - 1].rate : rate;
            const added = Math.max(0, rate - previous);
            return (
              <li key={title}>
                <div className="flex flex-col justify-end sm:h-80">
                  <span className="type-display text-ink text-4xl tabular-nums lg:text-5xl">{formatPercent(rate)}</span>
                  <div
                    aria-hidden
                    className={`mt-3 flex h-5 sm:flex-col-reverse ${BAR_SIZE}`}
                    style={{ '--share': rate / highest } as CSSProperties}
                  >
                    <div className="bg-night" style={{ flexGrow: rate - added }} />
                    <div className="bg-cobalt" style={{ flexGrow: added }} />
                  </div>
                </div>
                <h3 className="mt-5 text-lg leading-snug">{title}</h3>
                <p className="mt-1.5 max-w-[30ch] sm:pr-3">{description}</p>
                {index > 0 && (
                  <p className="text-ink mt-3 flex items-center gap-2 font-semibold">
                    <span aria-hidden className="bg-cobalt size-3" />
                    Cộng thêm {formatPercent(added)}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
