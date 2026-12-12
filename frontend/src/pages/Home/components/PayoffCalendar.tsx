import { CalendarCheck } from 'lucide-react';
import InView from '@/components/ui/InView';
import { cn } from '@/lib/utils';
import { formatMonths } from '@/utils/format';

interface PayoffCalendarProps {
  /** Length of the chosen plan. */
  months: number;
  /** Length of the minimum-payment plan, never shorter than `months`. */
  baselineMonths: number;
  payoffs: { name: string; month: number }[];
}

/** One cell per month of the slow plan: still paying, a debt cleared, or already free. */
export default function PayoffCalendar({ months, baselineMonths, payoffs }: PayoffCalendarProps) {
  const payoffMonths = new Set(payoffs.map(({ month }) => month));
  const freeMonths = baselineMonths - months;

  return (
    <div>
      <h3 className="text-lg">
        {freeMonths > 0 ? `${formatMonths(freeMonths)} cuối không còn phải trả nợ` : 'Lịch trả nợ của bạn'}
      </h3>
      <InView aria-hidden threshold={0.2} className="mt-5 grid grid-cols-6 gap-1.5 sm:grid-cols-8 sm:gap-2">
        {Array.from({ length: baselineMonths }, (_, index) => index + 1).map((month) => (
          <div key={month} className="rise" style={{ transitionDelay: `${month * 20}ms` }}>
            <div
              className={cn(
                'rounded-control flex h-14 items-end justify-between border p-2 text-sm font-medium tabular-nums transition-colors duration-300 sm:h-[4.5rem] sm:p-2.5',
                month > months && 'border-line border-dashed',
                month <= months && 'bg-cobalt/45 text-ink border-transparent',
                payoffMonths.has(month) && 'bg-haze text-night',
              )}
            >
              {month}
              {payoffMonths.has(month) && <CalendarCheck size={18} strokeWidth={1.75} className="self-start" />}
            </div>
          </div>
        ))}
      </InView>
      <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-3">
        {payoffs.map(({ name, month }) => (
          <li key={name} className="border-haze border-l-2 pl-4">
            <span className="text-ink block font-semibold">Tháng {month}</span>
            Hết nợ {name.toLowerCase()}
          </li>
        ))}
      </ul>
    </div>
  );
}
