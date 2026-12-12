import Card from '@/components/ui/Card';
import CountUp from '@/components/ui/CountUp';
import { cn } from '@/lib/utils';
import { formatAmount, formatVnd } from '@/utils/format';

const DUE_STRIPES = 'bg-[repeating-linear-gradient(135deg,#2c54cf_0_5px,#8ea6ea_5px_9px)]';

interface MoneyFlowProps {
  month: number;
  income: number;
  spent: number;
  debtPaid: number;
  /** Debt still due this month. Undefined for a month that is over. */
  stillDue?: number;
  daysLeft: number;
}

/** Where the month's income went, and what is really free to spend once the debts still due are set aside. */
export default function MoneyFlow({ month, income, spent, debtPaid, stillDue, daysLeft }: MoneyFlowProps) {
  const isCurrent = stillDue !== undefined;
  const left = income - spent - debtPaid - (stillDue ?? 0);
  const isShort = left < 0;
  const perDay = daysLeft > 0 ? Math.max(0, Math.round(left / daysLeft / 1000) * 1000) : 0;
  const parts = [
    { label: 'Đã chi', value: spent, fill: 'bg-haze' },
    { label: 'Đã trả nợ', value: debtPaid, fill: 'bg-cobalt' },
    ...(isCurrent ? [{ label: 'Nợ sắp đến hạn', value: stillDue, fill: DUE_STRIPES }] : []),
    {
      label: isCurrent ? 'Còn tiêu được' : 'Để dành được',
      value: Math.max(0, left),
      fill: 'bg-[#dff3e8] shadow-[inset_0_0_0_1.5px_#1f9d68]',
    },
  ];
  const title = isCurrent
    ? isShort
      ? 'Đang thiếu cho tháng này'
      : 'Còn tiêu được đến cuối tháng'
    : `Tháng ${month} ${isShort ? 'chi quá' : 'để dành được'}`;

  return (
    <Card aria-labelledby="flow-title" className="animate-enter-rise [animation-delay:80ms]">
      <div className="grid items-center gap-x-10 gap-y-5 xl:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]">
        <div>
          <h2 id="flow-title" className="type-display text-xl leading-tight">
            {title}
          </h2>
          <p
            className={cn(
              'type-display text-ink mt-1 mb-1.5 text-[2.5rem] leading-tight tabular-nums sm:text-[3.1rem]',
              isShort && 'text-danger',
            )}
          >
            <CountUp isEager value={Math.abs(left)} format={formatAmount} />
          </p>
          <p>
            {!isCurrent ? (
              'Phần thu nhập còn lại sau chi tiêu và trả nợ.'
            ) : isShort ? (
              'Chi tiêu và nợ sắp đến hạn đang nhiều hơn thu nhập.'
            ) : daysLeft > 0 ? (
              <>
                Khoảng <strong className="text-ink font-semibold">{formatVnd(perDay)}</strong> mỗi ngày trong {daysLeft}{' '}
                ngày còn lại, sau khi đã chừa tiền trả nợ.
              </>
            ) : (
              'Hôm nay là ngày cuối tháng, tiền trả nợ đã được chừa ra.'
            )}
          </p>
        </div>

        <div className="min-w-0">
          <p className="mb-2.5 flex justify-between gap-2.5 text-[0.9375rem]">
            <span>Tiền tháng {month} đi đâu</span>
            <span>
              Thu vào <strong className="text-ink font-semibold tabular-nums">{formatAmount(income)}</strong>
            </span>
          </p>
          <div
            aria-hidden
            className="animate-enter-wipe flex h-11 gap-0.5 overflow-hidden rounded-xl [animation-delay:400ms]"
          >
            {parts
              .filter(({ value }) => value > 0)
              .map(({ label, value, fill }) => (
                <div
                  key={label}
                  title={`${label}: ${formatAmount(value)}`}
                  className={cn('min-w-0.75 basis-0 transition-[flex-grow] duration-700', fill)}
                  style={{ flexGrow: value }}
                />
              ))}
          </div>
          <dl
            className={cn('mt-4 grid grid-cols-2 gap-x-4.5 gap-y-3', isCurrent ? 'md:grid-cols-4' : 'md:grid-cols-3')}
          >
            {parts.map(({ label, value, fill }) => (
              <div key={label} className="text-sm leading-normal">
                <dt className="flex items-center gap-2">
                  <span aria-hidden className={cn('size-3 shrink-0 rounded-sm', fill)} />
                  {label}
                </dt>
                <dd className="text-ink mt-0.5 text-lg font-semibold tabular-nums">{formatAmount(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Card>
  );
}
