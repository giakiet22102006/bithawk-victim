import { CircleCheck } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import CountUp from '@/components/ui/CountUp';
import RangeField from '@/components/ui/RangeField';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { formatMonth } from '@/utils/date';
import { neverEnds } from '@/utils/debts';
import type { RepaymentPlan } from '@/utils/plan';
import { formatAmount, formatMonths } from '@/utils/format';
import { PLAN_WAYS, type PlanWay } from '../ways';

const STEP = 100_000;

interface PlanControlsProps {
  way: PlanWay;
  onWayChange: (way: PlanWay) => void;
  extra: number;
  onExtraChange: (extra: number) => void;
  /** The extra payment the account has now. */
  saved: number;
  ceiling: number;
  plan: RepaymentPlan;
  minimum: RepaymentPlan;
  isSaving: boolean;
  failure?: string;
  onSave: () => void;
}

/** Choose how to pay, and read off what that does. */
export default function PlanControls(props: PlanControlsProps) {
  const { way, onWayChange, extra, onExtraChange, saved, ceiling, plan, minimum } = props;
  const isEndless = neverEnds(plan);

  return (
    <div data-tone="paper" className="rounded-[20px] px-5 py-5.5 shadow-[0_30px_60px_-24px_rgb(11_20_51/0.4)] sm:px-6">
      <SegmentedControl
        label="Cách trả nợ"
        options={[
          { id: 'avalanche', label: PLAN_WAYS.avalanche.name },
          { id: 'snowball', label: PLAN_WAYS.snowball.name },
        ]}
        value={way}
        onChange={onWayChange}
      />
      <p className="mt-2 min-h-10 text-[0.8438rem] leading-normal">{PLAN_WAYS[way].why}</p>
      <div className="mt-3 [--color-line:var(--color-sky)]">
        <RangeField
          label="Trả thêm mỗi tháng"
          min={0}
          max={ceiling}
          step={STEP}
          value={extra}
          format={(value) => (value ? formatAmount(value) : 'Không trả thêm')}
          onChange={onExtraChange}
        />
      </div>

      <div aria-live="polite" className="border-line mt-1.5 border-t pt-3.5">
        {isEndless ? (
          <>
            <p>Với mức trả này</p>
            <p className="type-display text-ink text-[2.3rem] leading-tight">Nợ chưa giảm</p>
            <p>Số tiền trả chưa đủ tiền lãi. Hãy trả thêm.</p>
          </>
        ) : (
          <>
            <p>Bạn sẽ hết nợ vào</p>
            <p className="type-display text-ink my-0.5 text-[2.3rem] leading-tight tabular-nums sm:text-[2.7rem]">
              <CountUp isEager value={plan.months} format={(months) => `Tháng ${formatMonth(Math.round(months))}`} />
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <dt>Còn</dt>
                <dd className="type-display text-ink text-[1.35rem]">
                  <CountUp isEager value={plan.months} format={formatMonths} />
                </dd>
              </div>
              <div>
                <dt>Tiền lãi phải trả</dt>
                <dd className="type-display text-ink text-[1.35rem]">
                  <CountUp isEager value={plan.totalInterest} format={formatAmount} />
                </dd>
              </div>
            </dl>
            <p className="mt-3">
              {neverEnds(minimum) ? (
                'Chỉ trả tối thiểu thì nợ không bao giờ hết.'
              ) : (
                <>
                  So với chỉ trả tối thiểu, bạn sớm hơn{' '}
                  <strong className="text-ink font-semibold">{formatMonths(minimum.months - plan.months)}</strong> và
                  bớt{' '}
                  <strong className="text-cobalt font-semibold">
                    {formatAmount(minimum.totalInterest - plan.totalInterest)}
                  </strong>{' '}
                  tiền lãi.
                </>
              )}
            </p>
          </>
        )}
      </div>

      {extra !== saved ? (
        <>
          {props.failure && (
            <div className="mt-3">
              <Alert title={props.failure} />
            </div>
          )}
          <Button
            className="animate-enter-pop mt-4 min-h-11.5 w-full px-4 whitespace-normal shadow-none"
            busyLabel={props.isSaving ? 'Đang lưu' : undefined}
            onClick={props.onSave}
          >
            {extra ? `Dùng ${formatAmount(extra)} cho kế hoạch của tôi` : 'Bỏ khoản trả thêm'}
          </Button>
        </>
      ) : (
        <p className="mt-3.5 flex gap-2.25 text-[0.8438rem] leading-normal">
          <CircleCheck size={17} aria-hidden className="text-success mt-px shrink-0" />
          <span>
            {saved ? `Đang dùng ${formatAmount(saved)} trả thêm mỗi tháng.` : 'Bạn chưa trả thêm khoản nào.'} Tổng quan
            tính theo số này{way === 'snowball' && ', nhưng vẫn xếp lãi cao trước'}.
          </span>
        </p>
      )}
    </div>
  );
}
