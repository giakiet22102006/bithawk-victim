import Card from '@/components/ui/Card';
import Tag from '@/components/ui/Tag';
import { cn } from '@/lib/utils';
import { formatMonth } from '@/utils/date';
import { neverEnds } from '@/utils/debts';
import type { RepaymentPlan } from '@/utils/plan';
import { formatAmount } from '@/utils/format';
import { PLAN_WAYS, type PlanWay } from '../ways';

interface ComparisonProps {
  plans: Record<PlanWay | 'minimum', RepaymentPlan>;
  way: PlanWay;
  onWayChange: (way: PlanWay) => void;
}

function Figures({ plan }: { plan: RepaymentPlan }) {
  const isEndless = neverEnds(plan);
  const first = plan.order[0];
  const rows = [
    ['Hết nợ', isEndless ? 'Không bao giờ' : formatMonth(plan.months)],
    ['Tổng tiền lãi', isEndless ? 'Tăng mãi' : formatAmount(plan.totalInterest)],
    ['Xong khoản đầu tiên', first ? formatMonth(first.month) : 'Chưa rõ'],
  ];
  return (
    <dl className="mt-3 space-y-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-3 text-[0.9063rem]">
          <dt>{label}</dt>
          <dd className="text-ink font-semibold whitespace-nowrap">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const CARD = 'rounded-[18px] border-2 px-5 py-4.5 text-left';

/** The same money, paid three ways. */
export default function Comparison({ plans, way, onWayChange }: ComparisonProps) {
  const ways = ['avalanche', 'snowball'] as const;
  const cheapest = Math.min(...ways.map((id) => Math.round(plans[id].totalInterest)));

  return (
    <Card aria-labelledby="ways-title" className="animate-enter-rise mt-4.5 [animation-delay:500ms]">
      <h2 id="ways-title" className="type-display text-xl leading-tight">
        So sánh các cách trả
      </h2>
      <p className="mt-0.5 text-sm">Cùng số tiền trả thêm, chỉ khác thứ tự.</p>
      <div className="mt-4 grid gap-3.5 md:grid-cols-3">
        {ways.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={way === id}
            onClick={() => onWayChange(id)}
            className={cn(
              CARD,
              'cursor-pointer transition-[translate,border-color] duration-200 hover:-translate-y-0.75',
              way === id ? 'border-cobalt bg-[#f7f9ff]' : 'border-line hover:border-field',
            )}
          >
            <span className="text-ink flex items-center justify-between gap-2 font-semibold">
              {PLAN_WAYS[id].name}
              {!neverEnds(plans[id]) && Math.round(plans[id].totalInterest) === cheapest && (
                <Tag tone="green">Ít lãi nhất</Tag>
              )}
            </span>
            <Figures plan={plans[id]} />
          </button>
        ))}
        <div className={cn(CARD, 'border-line border-dashed')}>
          <h3 className="text-ink font-semibold">{PLAN_WAYS.minimum.name}</h3>
          <Figures plan={plans.minimum} />
        </div>
      </div>
    </Card>
  );
}
