import { useState } from 'react';
import Card from '@/components/ui/Card';
import { formatAmount } from '@/utils/format';
import type { getTotals, Month } from '@/utils/spending';

const WIDTH = 420;
const HEIGHT = 170;
const BASE = 148;
const SCALE_STEP = 10_000_000;

type MonthTotals = Month & ReturnType<typeof getTotals>;

interface SixMonthsProps {
  months: MonthTotals[];
  selected: number;
  onSelect: (index: number) => void;
}

/** Money in against money out. Pressing a month opens it. */
export default function SixMonths({ months, selected, onSelect }: SixMonthsProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const top =
    Math.ceil(Math.max(1, ...months.map((m) => Math.max(m.income, m.spent + m.debt))) / SCALE_STEP) * SCALE_STEP;
  const slot = WIDTH / months.length;
  const toY = (value: number) => BASE - (value / top) * (BASE - 16);
  const bar = (x: number, value: number) =>
    value > 0 ? `M${x} ${BASE}V${Math.min(BASE, toY(value) + 4)}q0-4 4-4h12q4 0 4 4V${BASE}Z` : '';
  const active = hovered === null ? undefined : months[hovered];

  return (
    <Card aria-labelledby="six-months-title" className="animate-enter-rise [animation-delay:460ms]">
      <h2 id="six-months-title" className="type-display text-xl leading-tight">
        6 tháng gần đây
      </h2>
      <div className="relative mt-3.5" onPointerLeave={() => setHovered(null)}>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block w-full overflow-visible">
          {[1, 0.5, 0].map((share) => (
            <g key={share}>
              <path d={`M0 ${toY(top * share)}H${WIDTH}`} stroke="var(--color-line)" />
              {share > 0 && (
                <text x="0" y={toY(top * share) - 4} fontSize="12" fill="#6b789f">
                  {(top * share) / 1_000_000} tr
                </text>
              )}
            </g>
          ))}
          {months.map((month, index) => (
            <g
              key={month.key}
              role="button"
              tabIndex={0}
              aria-current={index === selected}
              aria-label={`Tháng ${month.month}: thu ${formatAmount(month.income)}, chi ${formatAmount(month.spent + month.debt)}`}
              className="group cursor-pointer"
              onPointerEnter={() => setHovered(index)}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered(null)}
              onClick={() => onSelect(index)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                onSelect(index);
              }}
            >
              <rect
                x={index * slot + 4}
                y="6"
                width={slot - 8}
                height={BASE - 6}
                rx="8"
                className={index === selected ? 'fill-ice' : 'group-hover:fill-ice fill-transparent'}
              />
              <path
                d={bar(index * slot + slot / 2 - 21, month.income)}
                fill="#1f9d68"
                className="animate-enter-wipe-up origin-bottom [transform-box:fill-box]"
                style={{ animationDelay: `${500 + index * 70}ms` }}
              />
              <path
                d={bar(index * slot + slot / 2 + 1, month.spent + month.debt)}
                fill="var(--color-cobalt)"
                className="animate-enter-wipe-up origin-bottom [transform-box:fill-box]"
                style={{ animationDelay: `${540 + index * 70}ms` }}
              />
              <text
                x={index * slot + slot / 2}
                y={HEIGHT - 4}
                textAnchor="middle"
                fontSize="12"
                className={index === selected ? 'fill-ink font-semibold' : 'fill-[#6b789f]'}
              >
                T{month.month}
              </text>
            </g>
          ))}
        </svg>
        {active && hovered !== null && (
          <div
            data-tone="night"
            className="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full rounded-[11px] px-3.25 py-2 text-sm leading-normal whitespace-nowrap tabular-nums"
            style={{ left: `${Math.min(80, Math.max(20, ((hovered + 0.5) / months.length) * 100))}%` }}
          >
            <p className="text-ink font-semibold">
              Tháng {active.month}/{active.year}
              {hovered === months.length - 1 && ', đến hôm nay'}
            </p>
            <p>Thu {formatAmount(active.income)}</p>
            <p>Chi {formatAmount(active.spent)}</p>
            <p>Trả nợ {formatAmount(active.debt)}</p>
          </div>
        )}
      </div>
      <p className="mt-2.5 flex flex-wrap gap-x-4.5 text-sm">
        <span className="flex items-center gap-1.75">
          <span className="size-3 rounded-sm bg-[#1f9d68]" />
          Thu vào
        </span>
        <span className="flex items-center gap-1.75">
          <span className="bg-cobalt size-3 rounded-sm" />
          Chi ra, gồm trả nợ
        </span>
      </p>
    </Card>
  );
}
