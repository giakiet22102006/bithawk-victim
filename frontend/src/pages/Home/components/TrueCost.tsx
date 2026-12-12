import { useState } from 'react';
import Ridges from '@/components/Ridges';
import Container from '@/components/ui/Container';
import CountUp from '@/components/ui/CountUp';
import InView from '@/components/ui/InView';
import RangeField from '@/components/ui/RangeField';
import SectionTitle from '@/components/ui/SectionTitle';
import { ICE_EDGE } from '@/constants/scenery';
import { calcLoanCost, type LoanOffer } from '@/utils/finance';
import { formatMillions, formatMonths, formatPercent } from '@/utils/format';
import LoanStatement from './LoanStatement';

const INITIAL_OFFER: LoanOffer = { principal: 20_000_000, months: 12, flatMonthlyRate: 1.5, upfrontFeeRate: 3 };

export default function TrueCost() {
  const [offer, setOffer] = useState(INITIAL_OFFER);
  const update = (key: keyof LoanOffer) => (value: number) => setOffer({ ...offer, [key]: value });
  const cost = calcLoanCost(offer);

  return (
    <section
      id="lai-that"
      data-tone="night"
      aria-labelledby="lai-that-title"
      className="relative overflow-hidden bg-[radial-gradient(900px_620px_at_82%_55%,#1d3a8c,transparent_70%)] pt-18 pb-36 sm:pt-24 sm:pb-60"
    >
      <Container className="grid items-center gap-x-22 gap-y-14 lg:grid-cols-[1fr_29rem] xl:grid-cols-[1fr_32.5rem]">
        <InView className="rise">
          <SectionTitle id="lai-that-title" className="text-4xl sm:text-[3.5rem] lg:text-[2.9rem] xl:text-[4rem]">
            <span className="block">Quảng cáo {formatPercent(cost.advertisedAnnualRate)}.</span>
            <span className="block">
              Thực trả{' '}
              <span className="text-cost">
                <CountUp from={cost.advertisedAnnualRate} value={cost.effectiveAnnualRate} format={formatPercent} />
              </span>
              .
            </span>
          </SectionTitle>
          <p className="mt-5 max-w-xl text-lg">
            Con số trên tờ rơi chỉ là dòng đầu tiên. Kéo thử theo khoản vay của bạn để thấy những dòng còn lại.
          </p>
          <div className="mt-9 grid gap-x-9 gap-y-5 sm:grid-cols-2">
            <RangeField
              label="Số tiền vay"
              min={5_000_000}
              max={100_000_000}
              step={1_000_000}
              value={offer.principal}
              format={formatMillions}
              onChange={update('principal')}
            />
            <RangeField
              label="Kỳ hạn"
              min={3}
              max={36}
              step={1}
              value={offer.months}
              format={formatMonths}
              onChange={update('months')}
            />
            <RangeField
              label="Lãi mỗi tháng"
              min={0}
              max={4}
              step={0.1}
              value={offer.flatMonthlyRate}
              format={formatPercent}
              onChange={update('flatMonthlyRate')}
            />
            <RangeField
              label="Phí trừ trước"
              min={0}
              max={10}
              step={0.5}
              value={offer.upfrontFeeRate}
              format={formatPercent}
              onChange={update('upfrontFeeRate')}
            />
          </div>
        </InView>
        <LoanStatement offer={offer} cost={cost} />
      </Container>
      <Ridges {...ICE_EDGE} />
    </section>
  );
}
