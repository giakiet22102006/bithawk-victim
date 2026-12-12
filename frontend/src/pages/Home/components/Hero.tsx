import ColumnField from '@/components/ColumnField';
import ButtonLink from '@/components/ui/ButtonLink';
import CountUp from '@/components/ui/CountUp';
import Container from '@/components/ui/Container';
import { PATHS } from '@/constants/site';
import type { LoanCost, LoanOffer } from '@/utils/finance';
import { formatMillions, formatMonths, formatPercent } from '@/utils/format';
import LoanCostCalculator from './LoanCostCalculator';

interface HeroProps {
  offer: LoanOffer;
  cost: LoanCost;
  onOfferChange: (offer: LoanOffer) => void;
}

export default function Hero({ offer, cost, onOfferChange }: HeroProps) {
  const totalPaid = cost.monthlyPayment * offer.months;

  return (
    <section data-tone="night" className="relative isolate overflow-hidden">
      <Container className="pt-12 pb-64 sm:pt-16 sm:pb-72 lg:pb-20">
        <h1 className="type-display text-[clamp(1.75rem,9.2vw,5rem)] leading-[1.14]">
          <span className="block">Quảng cáo {formatPercent(cost.advertisedAnnualRate)}.</span>
          <span className="block">
            Thực trả{' '}
            <span className="text-cost">
              <CountUp from={cost.advertisedAnnualRate} value={cost.effectiveAnnualRate} format={formatPercent} />
            </span>
            .
          </span>
        </h1>

        <div className="mt-7 grid items-start gap-12 lg:mt-9 lg:grid-cols-[1fr_29rem] lg:gap-20">
          <div className="max-w-xl">
            <p className="text-lg sm:text-xl sm:leading-relaxed">
              Đó là lãi mỗi năm của khoản vay {formatMillions(offer.principal)} trong {formatMonths(offer.months)}, sau
              khi cộng phí và lãi kép. BitHawk tìm ra con số thật của từng khoản nợ, rồi lập kế hoạch để bạn trả hết sớm
              hơn.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to={PATHS.register}>Tạo tài khoản</ButtonLink>
              <ButtonLink to="/#giai-phap" variant="secondary">
                Xem giải pháp
              </ButtonLink>
            </div>
          </div>
          <LoanCostCalculator offer={offer} cost={cost} onChange={onOfferChange} />
        </div>
      </Container>

      <ColumnField
        columns={cost.paidByMonth.map(({ principalPaid, costPaid }) => ({
          base: principalPaid / totalPaid,
          cost: costPaid / totalPaid,
        }))}
        baseClassName="bg-cobalt"
        className="absolute inset-x-0 bottom-0 -z-10 h-56 sm:h-64 lg:h-[46%]"
      />
    </section>
  );
}
