import { Scale } from 'lucide-react';
import RangeField from '@/components/ui/RangeField';
import { cn } from '@/lib/utils';
import type { UserDebt } from '@/types/debt';
import { toPlanDebt } from '@/utils/debts';
import { formatAmount, formatPercent } from '@/utils/format';
import { compareWithDebt, type PortfolioRates } from '@/utils/investment';
import { formatSigned } from '../money';

const TICK = 0.1;

interface DebtVsInvestProps {
  /** The costliest open debt. Undefined when nothing is owed. */
  debt?: UserDebt;
  rates: PortfolioRates;
  monthly: number;
  onMonthlyChange: (monthly: number) => void;
}

/**
 * The page's first question, on one scale: what a year of the same money does against the costliest debt, and what it
 * might do invested.
 */
export default function DebtVsInvest({ debt, rates, monthly, onMonthlyChange }: DebtVsInvestProps) {
  const debtRate = debt ? toPlanDebt(debt).annualRate / 100 : 0;
  const result = compareWithDebt(monthly, debtRate, rates);
  const low = Math.min(0, Math.floor(rates.bad / TICK) * TICK);
  const high = Math.ceil(Math.max(debtRate, rates.good) / TICK) * TICK;
  const toX = (rate: number) => ((rate - low) / (high - low)) * 100;
  const ticks = Array.from({ length: Math.round((high - low) / TICK) + 1 }, (_, index) => low + index * TICK);
  /* Narrow screens would crowd every tick. */
  const skip = ticks.length > 7 ? 2 : 1;
  const isDebtBetter = debtRate > rates.expected;
  const zero = <span className="absolute -inset-y-1.25 w-0.5 bg-white/70" style={{ left: `${toX(0)}%` }} />;
  const track = 'relative mt-2 h-4.5 rounded-[9px] bg-white/10';
  const figure = 'type-display text-ink text-[1.7rem] leading-tight whitespace-nowrap tabular-nums sm:text-[2.1rem]';

  return (
    <section
      data-tone="night"
      aria-labelledby="duel-title"
      className="animate-enter-rise relative isolate overflow-hidden rounded-[22px] bg-[radial-gradient(560px_300px_at_100%_0,#2a51bf,transparent)] px-4.5 py-5.5 [animation-delay:100ms] sm:px-8.5 sm:pt-7.5 sm:pb-6.5 lg:rounded-[26px]"
    >
      <svg aria-hidden viewBox="0 0 420 180" className="absolute -right-5 -bottom-2 -z-10 w-105 opacity-16">
        <path fill="#fff" d="M0 180 90 96 130 120 232 12 296 92 332 72 420 150V180Z" />
        <path fill="#8fadf2" d="M232 12 296 92 332 72 420 150V180H262L282 104Z" />
      </svg>
      <h2 id="duel-title" className="type-display text-[1.35rem] leading-tight sm:text-[1.6rem]">
        {debt ? 'Trả nợ trước hay đầu tư trước?' : 'Cùng số tiền, sau 12 tháng'}
      </h2>

      <div className="mt-5 grid items-start gap-x-11 gap-y-5.5 xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
        <div>
          <p>{debt ? 'Cùng một số tiền mỗi tháng, xem cách nào lợi hơn cho bạn.' : 'Chọn số tiền góp mỗi tháng.'}</p>
          <div className="mt-3.5 [--color-accent:#fff] [--color-line:rgb(255_255_255/0.22)]">
            <RangeField
              label="Số tiền mỗi tháng"
              min={500_000}
              max={10_000_000}
              step={500_000}
              value={monthly}
              format={formatAmount}
              onChange={onMonthlyChange}
            />
          </div>
        </div>

        <div className="space-y-5">
          {debt && (
            <div>
              <p className="flex flex-wrap items-end justify-between gap-x-3">
                <span className="text-ink font-semibold break-words">Trả thêm vào {debt.name}</span>
                <span className={figure}>+{formatAmount(result.saved)}</span>
              </p>
              <div aria-hidden className={track}>
                {zero}
                <span
                  className="bg-cost animate-enter-wipe absolute inset-y-0 rounded-[9px] transition-[left,width] duration-700 [animation-delay:500ms]"
                  style={{ left: `${toX(0)}%`, width: `${toX(debtRate) - toX(0)}%` }}
                />
              </div>
              <p className="mt-1.5 text-[0.8438rem]">
                Đỡ tiền lãi sau 12 tháng. Lãi {formatPercent(debtRate * 100)} mỗi năm,{' '}
                <strong className="text-ink font-semibold">chắc chắn</strong>.
              </p>
            </div>
          )}
          <div>
            <p className="flex flex-wrap items-end justify-between gap-x-3">
              <span className="text-ink font-semibold">Đầu tư theo gợi ý</span>
              <span className={figure}>{formatSigned(result.expected)}</span>
            </p>
            <div aria-hidden className={track}>
              {zero}
              <span
                className="bg-haze animate-enter-wipe absolute inset-y-0 rounded-[9px] transition-[left,width] duration-700 [animation-delay:650ms]"
                style={{
                  left: `${toX(Math.min(0, rates.expected))}%`,
                  width: `${Math.abs(toX(rates.expected) - toX(0))}%`,
                }}
              />
              {/* The reach from a bad year to a good one. */}
              <span
                className="animate-enter-wipe absolute inset-y-1.75 rounded-sm bg-white/55 transition-[left,width] duration-700 [animation-delay:800ms]"
                style={{ left: `${toX(rates.bad)}%`, width: `${toX(rates.good) - toX(rates.bad)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[0.8438rem]">
              Kỳ vọng {formatPercent(rates.expected * 100)} mỗi năm. Xấu thì {formatSigned(result.bad)}, tốt thì{' '}
              {formatSigned(result.good)}.
            </p>
          </div>
          <div aria-hidden className="relative h-4.5 text-xs">
            {ticks.map((tick, index) => (
              <span
                key={index}
                className={cn('absolute -translate-x-1/2 whitespace-nowrap', index % skip !== 0 && 'max-sm:hidden')}
                style={{ left: `${toX(tick)}%` }}
              >
                {Math.round(tick * 100)}%
              </span>
            ))}
          </div>
        </div>
      </div>

      <p aria-live="polite" className="border-line mt-5.5 flex items-start gap-3.25 border-t pt-4.5">
        <Scale size={22} aria-hidden className="text-cost mt-0.5 shrink-0" />
        <span>
          {!debt ? (
            <>
              <strong className="text-ink font-semibold">Bạn không có khoản nợ nào.</strong> Giữ một quỹ dự phòng trước,
              rồi đầu tư phần tiền chưa cần dùng.
            </>
          ) : isDebtBetter ? (
            <>
              <strong className="text-ink font-semibold">Trả nợ lời hơn.</strong> Mỗi tháng {formatAmount(monthly)} trả
              vào {debt.name} giúp bạn được thêm khoảng{' '}
              <strong className="text-ink font-semibold">{formatAmount(result.saved - result.expected)}</strong> một năm
              so với đầu tư, mà không phải chịu rủi ro. Giữ một quỹ dự phòng trước, phần dư hãy trả nợ.
            </>
          ) : (
            <>
              <strong className="text-ink font-semibold">Đầu tư được rồi.</strong> Lãi khoản nợ thấp hơn mức sinh lời kỳ
              vọng. Nhớ giữ quỹ dự phòng và chỉ đầu tư phần tiền chưa cần dùng.
            </>
          )}
        </span>
      </p>
    </section>
  );
}
