import { Flag } from 'lucide-react';
import { useState } from 'react';
import Card from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { formatMonth } from '@/utils/date';
import { toPlanDebt } from '@/utils/debts';
import { formatAmount, formatPercent } from '@/utils/format';
import { isExtraPayment, type RepaymentPlan } from '@/utils/plan';
import { getLaneId } from '../ways';

/** The longest bar stops here, leaving room for its date. */
const FULL = 88;

interface PayoffLanesProps {
  plan: RepaymentPlan;
  highlighted: string[];
}

/** One lane per debt, one block per month until it is gone: darker blocks are the months that get the extra money. */
export default function PayoffLanes({ plan, highlighted }: PayoffLanesProps) {
  const [hovered, setHovered] = useState<{ debtId: string; month: number } | null>(null);
  const span = plan.months;

  return (
    <Card aria-labelledby="order-title" className="animate-enter-rise mt-4.5 [animation-delay:420ms]">
      <h2 id="order-title" className="type-display text-xl leading-tight">
        Trả xong theo thứ tự
      </h2>
      <p className="mt-0.5 text-sm">Mỗi ô là một tháng. Xong khoản này, tiền dồn sang khoản kế tiếp.</p>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <span className="flex items-center gap-2">
          <span aria-hidden className="bg-cobalt h-2.5 w-4.5 rounded-sm" />
          Được dồn thêm tiền
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="bg-haze h-2.5 w-4.5 rounded-sm" />
          Trả mức tối thiểu
        </span>
      </p>

      <ol className="divide-y divide-[#eef2fd]">
        {plan.order.map(({ debt, month, payments }, index) => {
          const width = (month / span) * FULL;
          const extraMonths = payments.filter((payment) => isExtraPayment(payment, debt)).length;
          const active = hovered?.debtId === debt.id ? hovered.month : null;
          return (
            <li
              key={debt.id}
              id={getLaneId(debt.id)}
              className={cn(
                '-mx-2 grid items-center gap-x-4.5 gap-y-1.5 rounded-[14px] px-2 py-3.25 transition-colors md:grid-cols-[14.5rem_minmax(0,1fr)]',
                highlighted.includes(debt.id) && 'bg-ice',
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="bg-night grid size-8 shrink-0 place-items-center rounded-full text-[0.9375rem] font-semibold text-white">
                  {index + 1}
                </span>
                <p className="min-w-0 leading-snug">
                  <span className="text-ink block truncate font-semibold">{debt.name}</span>
                  <span className="block text-[0.8125rem]">
                    {formatAmount(debt.balance)}, lãi {formatPercent(toPlanDebt(debt).annualRate)} mỗi năm
                  </span>
                </p>
              </div>
              <div className="relative h-7.5 max-md:mr-18">
                <p className="sr-only">
                  Trả xong tháng {formatMonth(month)}, {extraMonths} tháng được dồn thêm tiền.
                </p>
                <div
                  aria-hidden
                  onPointerLeave={() => setHovered(null)}
                  className="animate-enter-wipe absolute inset-y-1 left-0 flex gap-0.5 overflow-hidden rounded-lg transition-[width] duration-700"
                  style={{ width: `${width}%`, animationDelay: `${600 + index * 120}ms` }}
                >
                  {payments.map((payment, position) => (
                    <span
                      key={position}
                      onPointerEnter={() => setHovered({ debtId: debt.id, month: position + 1 })}
                      className={cn(
                        'min-w-0 flex-1 rounded-[3px] hover:brightness-110',
                        isExtraPayment(payment, debt) ? 'bg-cobalt' : 'bg-haze',
                      )}
                    />
                  ))}
                </div>
                <p
                  aria-hidden
                  className="text-ink absolute top-1/2 ml-2.5 flex -translate-y-1/2 items-center gap-1.5 text-[0.8438rem] font-semibold whitespace-nowrap transition-[left] duration-700"
                  style={{ left: `${width}%` }}
                >
                  <Flag size={15} className="text-cost" />
                  {formatMonth(month)}
                </p>
                {active !== null && (
                  <p
                    data-tone="night"
                    className="pointer-events-none absolute bottom-full z-10 mb-1.5 -translate-x-1/2 rounded-[11px] px-3.25 py-2 text-sm leading-normal whitespace-nowrap"
                    style={{ left: `${Math.min(85, Math.max(15, ((active - 0.5) / span) * FULL))}%` }}
                  >
                    <span className="text-ink block font-semibold">Tháng {formatMonth(active)}</span>
                    Trả {formatAmount(payments[active - 1])}
                    {isExtraPayment(payments[active - 1], debt) && ', có dồn thêm'}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-1.5 grid gap-x-4.5 text-[0.8125rem] text-[#6b789f] md:grid-cols-[14.5rem_minmax(0,1fr)]">
        <span className="max-md:hidden" />
        <div aria-hidden className="relative h-4.5 max-md:mr-18">
          <span className="absolute left-0">{formatMonth(1)}</span>
          {span > 4 && (
            <span className="absolute -translate-x-1/2" style={{ left: `${FULL / 2}%` }}>
              {formatMonth(Math.ceil(span / 2))}
            </span>
          )}
          <span className="absolute -translate-x-1/2" style={{ left: `${FULL}%` }}>
            {formatMonth(span)}
          </span>
        </div>
      </div>
    </Card>
  );
}
