import { useState } from 'react';
import Card from '@/components/ui/Card';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { formatMonth } from '@/utils/date';
import { formatAmount } from '@/utils/format';
import { isExtraPayment, type RepaymentPlan } from '@/utils/plan';

const FIRST_ROWS = 6;
const CELL = 'border-b border-[#eef2fd] px-3 py-2.75 text-right';
const FIRST_CELL = 'text-ink sticky left-0 bg-white pr-3 text-left font-semibold';
const HEAD = 'border-line border-b px-3 py-2 text-right text-[0.8125rem] font-semibold text-[#6b789f]';

/** What every debt is paid, month by month. */
export default function Schedule({ plan }: { plan: RepaymentPlan }) {
  const [isAll, setIsAll] = useState(false);
  /* On phones the totals come first, so they are seen without swiping. */
  const isPhone = useMediaQuery('(max-width: 40rem)');
  const rows = Array.from({ length: isAll ? plan.months : Math.min(FIRST_ROWS, plan.months) }, (_, index) => index);

  const debtHeads = plan.order.map(({ debt }) => (
    <th key={debt.id} scope="col" className={HEAD}>
      {debt.name}
    </th>
  ));
  const totalHeads = [
    <th key="paid" scope="col" className={HEAD}>
      {isPhone ? 'Trả' : 'Trả trong tháng'}
    </th>,
    <th key="left" scope="col" className={HEAD}>
      Còn nợ
    </th>,
  ];

  return (
    <Card aria-labelledby="schedule-title" className="animate-enter-rise mt-4.5 [animation-delay:580ms]">
      <h2 id="schedule-title" className="type-display text-xl leading-tight">
        Lịch trả từng tháng
      </h2>
      {isPhone && <p className="mt-1 text-[0.8125rem]">Vuốt ngang để xem từng khoản.</p>}
      <div className="mt-3.5 overflow-x-auto">
        <table className="w-full text-[0.9063rem] whitespace-nowrap tabular-nums">
          <thead>
            <tr>
              <th scope="col" className={cn(HEAD, 'sticky left-0 bg-white pl-0 text-left')}>
                Tháng
              </th>
              {isPhone ? [...totalHeads, ...debtHeads] : [...debtHeads, ...totalHeads]}
            </tr>
          </thead>
          <tbody>
            {rows.map((index) => {
              const debtCells = plan.order.map(({ debt, month, payments }) => {
                const payment = payments[index] ?? 0;
                const isLast = month === index + 1;
                return (
                  <td
                    key={debt.id}
                    className={cn(
                      CELL,
                      isLast
                        ? 'text-success font-semibold'
                        : isExtraPayment(payment, debt) && 'text-cobalt font-semibold',
                    )}
                  >
                    {payment ? formatAmount(payment) : 0}
                    {isLast && payment > 0 && <span aria-label="trả xong"> ✓</span>}
                  </td>
                );
              });
              const totalCells = [
                <td key="paid" className={cn(CELL, 'text-ink font-semibold')}>
                  {formatAmount(plan.schedule[index].reduce((sum, payment) => sum + payment, 0))}
                </td>,
                <td key="left" className={CELL}>
                  {formatAmount(plan.balances[index + 1])}
                </td>,
              ];
              return (
                <tr
                  key={index}
                  className="animate-enter-slide"
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  <th scope="row" className={cn(CELL, FIRST_CELL, 'pl-0')}>
                    {formatMonth(index + 1)}
                  </th>
                  {isPhone ? [...totalCells, ...debtCells] : [...debtCells, ...totalCells]}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {plan.months > FIRST_ROWS && (
        <button
          type="button"
          onClick={() => setIsAll(!isAll)}
          className="border-line text-ink hover:border-ink mt-3 min-h-11 w-full cursor-pointer rounded-xl border font-semibold"
        >
          {isAll ? 'Thu gọn' : `Xem cả ${plan.months} tháng`}
        </button>
      )}
      <p className="mt-3 text-[0.8125rem]">
        Số <span className="text-cobalt font-semibold">màu xanh</span> là tháng khoản đó được dồn thêm tiền,{' '}
        <span className="text-success font-semibold">dấu ✓</span> là tháng trả xong.
      </p>
    </Card>
  );
}
