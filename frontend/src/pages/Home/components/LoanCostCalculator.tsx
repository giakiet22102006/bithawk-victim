import { useState } from 'react';
import Meter from '@/components/ui/Meter';
import RangeField from '@/components/ui/RangeField';
import { calcLoanCost, type LoanOffer } from '@/utils/finance';
import { formatMillions, formatMonths, formatPercent, formatVnd } from '@/utils/format';

const INITIAL_OFFER: LoanOffer = { principal: 20_000_000, months: 12, flatMonthlyRate: 1.5, upfrontFeeRate: 3 };

export default function LoanCostCalculator() {
  const [offer, setOffer] = useState(INITIAL_OFFER);
  const update = (key: keyof LoanOffer) => (value: number) => setOffer((current) => ({ ...current, [key]: value }));

  const cost = calcLoanCost(offer);
  const highestRate = Math.max(cost.effectiveAnnualRate, cost.advertisedAnnualRate, 1);
  const rates = [
    { label: 'Lãi được quảng cáo', value: cost.advertisedAnnualRate, muted: true },
    { label: 'Lãi thực bạn trả', value: cost.effectiveAnnualRate, muted: false },
  ];

  return (
    <div className="border-line bg-canvas rounded-panel border">
      <div className="p-5 sm:p-6">
        <h2 className="text-lg">Tính lãi thực của một khoản vay</h2>
        <div className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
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
      </div>

      <div className="border-line space-y-5 border-t p-5 sm:p-6">
        {rates.map(({ label, value, muted }) => (
          <div key={label}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm">{label}</span>
              <span className={muted ? 'text-lg tabular-nums' : 'text-ink text-3xl font-semibold tabular-nums'}>
                {formatPercent(value)}
                <span className="text-body text-sm font-normal">/năm</span>
              </span>
            </div>
            <Meter percent={(value / highestRate) * 100} muted={muted} className="mt-2" />
          </div>
        ))}
      </div>

      <dl className="border-line divide-line grid grid-cols-2 divide-x border-t text-sm">
        <div className="p-5 sm:px-6">
          <dt>Trả mỗi tháng</dt>
          <dd className="text-ink mt-1 text-base font-medium tabular-nums">{formatVnd(cost.monthlyPayment)}</dd>
        </div>
        <div className="p-5 sm:px-6">
          <dt>Tổng lãi và phí</dt>
          <dd className="text-ink mt-1 text-base font-medium tabular-nums">{formatVnd(cost.totalCost)}</dd>
        </div>
      </dl>
      <p className="border-line border-t px-5 py-4 text-[0.8125rem] sm:px-6">
        Lãi tính trên số tiền vay ban đầu. Lãi thực đã gồm phí và lãi kép theo tháng.
      </p>
    </div>
  );
}
