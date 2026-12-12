import { useState, type PointerEvent } from 'react';
import { formatMonth } from '@/utils/date';
import { neverEnds } from '@/utils/debts';
import { formatAmount, formatMonths } from '@/utils/format';

interface Plan {
  months: number;
  balances: number[];
}

const VIEW = { width: 520, height: 186, top: 10, bottom: 176 };
/** How far to draw a minimum-payment line that never reaches zero, relative to the plan. */
const ENDLESS_HORIZON = 2;
/** Hide the plan's date when it would run into the dates at either end. */
const LABEL_GAP = 0.2;

/** Balance over time as planned, against paying only the minimums. */
export default function BalanceChart({ plan, minimum }: { plan: Plan; minimum: Plan }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const isEndless = neverEnds(minimum);
  const isSame = plan.months === minimum.months;
  const horizon = isEndless ? plan.months * ENDLESS_HORIZON : minimum.months;
  const start = plan.balances[0];
  const ceiling = Math.max(start, ...minimum.balances.slice(0, horizon + 1));

  const toX = (month: number) => (month / horizon) * VIEW.width;
  const toY = (balance: number) => VIEW.bottom - (balance / ceiling) * (VIEW.bottom - VIEW.top);
  const toLine = ({ balances }: Plan) =>
    `M${balances
      .slice(0, horizon + 1)
      .map((balance, month) => `${toX(month).toFixed(1)} ${toY(balance).toFixed(1)}`)
      .join('L')}`;
  const planLine = toLine(plan);

  const onPointerMove = ({ clientX, currentTarget }: PointerEvent<HTMLDivElement>) => {
    const { left, width } = currentTarget.getBoundingClientRect();
    setHovered(Math.min(horizon, Math.max(0, Math.round(((clientX - left) / width) * horizon))));
  };
  const planEnd = plan.months / horizon;

  return (
    <>
      <div
        className="relative mt-3.5 touch-pan-y"
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        onPointerLeave={() => setHovered(null)}
      >
        <svg
          role="img"
          aria-label={`Dư nợ giảm từ ${formatAmount(start)} về 0 sau ${formatMonths(plan.months)} theo kế hoạch. Nếu chỉ trả tối thiểu: ${isEndless ? 'không bao giờ hết' : formatMonths(minimum.months)}.`}
          viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
          className="block w-full overflow-visible"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <linearGradient id="balance-fill" x2="0" y2="1">
            <stop stopColor="var(--color-cobalt)" stopOpacity=".25" />
            <stop offset="1" stopColor="var(--color-cobalt)" stopOpacity="0" />
          </linearGradient>
          <path d="M0 10H520M0 65H520M0 121H520M0 176H520" stroke="var(--color-line)" />
          {/* The plan draws itself, the rest is uncovered behind it, then the debt-free month is marked. */}
          <path
            d={`${planLine}L0 ${VIEW.bottom}Z`}
            fill="url(#balance-fill)"
            className="animate-enter-wipe [animation-delay:1100ms]"
          />
          {!isSame && (
            <path
              d={toLine(minimum)}
              stroke="#8ea3d6"
              strokeWidth="2.6"
              strokeDasharray="1 8"
              className="animate-enter-wipe [animation-delay:1350ms]"
            />
          )}
          <path
            d={planLine}
            pathLength={1}
            strokeDasharray="1"
            stroke="var(--color-cobalt)"
            strokeWidth="3.6"
            className="animate-enter-draw [animation-delay:1100ms]"
          />
          {!isEndless && (
            <circle
              cx={toX(plan.months)}
              cy={VIEW.bottom}
              r="6"
              fill="var(--color-cost)"
              stroke="#fff"
              strokeWidth="2.5"
              className="animate-enter-pop origin-center [animation-delay:2550ms] [transform-box:fill-box]"
            />
          )}
          {hovered !== null && (
            <g transform={`translate(${toX(hovered)})`}>
              <path d={`M0 ${VIEW.top}V${VIEW.bottom}`} stroke="var(--color-night)" strokeOpacity=".35" />
              <circle
                r="5.5"
                cy={toY(plan.balances[hovered] ?? 0)}
                fill="var(--color-cobalt)"
                stroke="#fff"
                strokeWidth="2.5"
              />
            </g>
          )}
        </svg>
        {hovered !== null && (
          <div
            data-tone="night"
            className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-[11px] px-3.25 py-2 text-sm leading-normal whitespace-nowrap tabular-nums"
            style={{ left: `${Math.min(80, Math.max(20, (hovered / horizon) * 100))}%` }}
          >
            <p className="text-ink font-semibold">{hovered === 0 ? 'Hôm nay' : `Tháng ${formatMonth(hovered)}`}</p>
            <p>Kế hoạch: {formatAmount(plan.balances[hovered] ?? 0)}</p>
            {!isSame && <p>Tối thiểu: {formatAmount(minimum.balances[hovered] ?? 0)}</p>}
          </div>
        )}
      </div>
      <div aria-hidden className="relative mt-1.5 flex justify-between text-[0.8125rem]">
        <span>Hôm nay</span>
        {planEnd > LABEL_GAP && planEnd < 1 - LABEL_GAP && (
          <span className="absolute -translate-x-1/2" style={{ left: `${planEnd * 100}%` }}>
            {formatMonth(plan.months)}
          </span>
        )}
        <span>{formatMonth(horizon)}</span>
      </div>
      <p className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.9063rem]">
        <span className="flex items-center gap-2">
          <span className="bg-cobalt h-[3px] w-5" />
          {isSame ? 'Trả mức tối thiểu' : 'Kế hoạch của bạn'}
        </span>
        {!isSame && (
          <span className="flex items-center gap-2">
            <span className="w-5 border-t-[3px] border-dotted border-[#8ea3d6]" />
            Chỉ trả tối thiểu
          </span>
        )}
      </p>
    </>
  );
}
