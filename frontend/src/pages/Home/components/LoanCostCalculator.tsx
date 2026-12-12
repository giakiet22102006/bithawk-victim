import RangeField from '@/components/ui/RangeField';
import type { LoanCost, LoanOffer } from '@/utils/finance';
import { formatMillions, formatMonths, formatPercent, formatVnd } from '@/utils/format';

interface LoanCostCalculatorProps {
  offer: LoanOffer;
  cost: LoanCost;
  onChange: (offer: LoanOffer) => void;
}

export default function LoanCostCalculator({ offer, cost, onChange }: LoanCostCalculatorProps) {
  const update = (key: keyof LoanOffer) => (value: number) => onChange({ ...offer, [key]: value });

  return (
    <div data-tone="night-raised" className="rounded-panel p-5 sm:p-7">
      <h2 className="text-lg">Thử với khoản vay của bạn</h2>
      <div className="mt-5 grid gap-x-8 gap-y-2 sm:grid-cols-2">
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

      <dl className="border-line mt-4 grid grid-cols-2 gap-x-8 border-t pt-5 text-sm">
        <div>
          <dt>Trả mỗi tháng</dt>
          <dd className="text-ink mt-1 text-lg font-semibold tabular-nums">{formatVnd(cost.monthlyPayment)}</dd>
        </div>
        <div>
          <dt>Tổng lãi và phí</dt>
          <dd className="text-cost mt-1 text-lg font-semibold tabular-nums">{formatVnd(cost.totalCost)}</dd>
        </div>
      </dl>

      <p className="border-line mt-5 border-t pt-4 text-[0.8125rem]">
        Mỗi cột trên nền là tổng tiền đã trả sau một tháng:{' '}
        <span className="whitespace-nowrap">
          <span aria-hidden className="bg-cobalt mr-1 inline-block size-2.5" />
          gốc
        </span>{' '}
        và{' '}
        <span className="whitespace-nowrap">
          <span aria-hidden className="bg-cost mr-1 inline-block size-2.5" />
          lãi, phí
        </span>
        . Lãi tính trên số tiền vay ban đầu.
      </p>
    </div>
  );
}
