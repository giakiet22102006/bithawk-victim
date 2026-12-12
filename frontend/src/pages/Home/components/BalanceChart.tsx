import { useState, type PointerEvent } from 'react';
import InView from '@/components/ui/InView';
import { cn } from '@/lib/utils';
import { formatMillions } from '@/utils/format';

interface Series {
  label: string;
  values: number[];
}

interface BalanceChartProps {
  title: string;
  /** Slower plan, drawn behind. Never below `highlight` in any month. */
  baseline: Series;
  highlight: Series;
}

const GRID_STEPS = 4;

/** Round an axis step up to 1, 2, 2.5 or 5 times a power of ten. */
function niceStep(rough: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  return ([1, 2, 2.5, 5].find((factor) => factor * magnitude >= rough) ?? 10) * magnitude;
}

export default function BalanceChart({ title, baseline, highlight }: BalanceChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);

  const monthCount = Math.max(baseline.values.length, highlight.values.length);
  const step = niceStep(Math.max(...baseline.values, ...highlight.values) / GRID_STEPS);
  const top = step * GRID_STEPS;
  const gridValues = Array.from({ length: GRID_STEPS + 1 }, (_, index) => top - index * step);
  const height = (value = 0) => `${(value / top) * 100}%`;
  const center = (month: number) => ((month + 0.5) / monthCount) * 100;

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const month = Math.floor(((event.clientX - bounds.left) / bounds.width) * monthCount);
    setHovered(Math.min(monthCount - 1, Math.max(0, month)));
  };

  const series = [
    { ...baseline, color: 'bg-cost' },
    { ...highlight, color: 'bg-haze' },
  ];

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <span className="text-ink font-semibold">{title}</span>
        <span className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {series.map(({ label, color }) => (
            <span key={label} className="flex items-center gap-2">
              <span aria-hidden className={cn('size-3', color)} />
              {label}
            </span>
          ))}
        </span>
      </figcaption>

      <div aria-hidden className="mt-8 flex gap-3 text-xs tabular-nums">
        <div className="flex h-72 flex-col justify-between sm:h-[25rem]">
          {gridValues.map((value) => (
            <span key={value} className="flex h-0 items-center justify-end whitespace-nowrap">
              {value === 0 ? '0' : formatMillions(value)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            className="relative h-72 touch-pan-y sm:h-[25rem]"
            onPointerMove={onPointerMove}
            onPointerDown={onPointerMove}
            onPointerLeave={() => setHovered(null)}
          >
            {gridValues.map((value) => (
              <div key={value} className="border-line absolute inset-x-0 border-t" style={{ bottom: height(value) }} />
            ))}
            <InView threshold={0.4} className="absolute inset-0">
              <div className="wipe-x flex h-full gap-px sm:gap-0.5">
                {Array.from({ length: monthCount }, (_, month) => (
                  <div
                    key={month}
                    className={cn(
                      'relative flex-1 transition-opacity duration-150 *:absolute *:inset-x-0 *:bottom-0',
                      hovered !== null && hovered !== month && 'opacity-45',
                    )}
                  >
                    {series.map(({ label, values, color }) => (
                      <div key={label} className={color} style={{ height: height(values[month]) }} />
                    ))}
                  </div>
                ))}
              </div>
            </InView>
            {hovered !== null && hovered < monthCount && (
              <div
                data-tone="paper"
                className="rounded-control pointer-events-none absolute top-0 z-10 w-max px-3.5 py-2.5"
                style={
                  hovered > monthCount / 2
                    ? { right: `calc(${100 - center(hovered)}% + 16px)` }
                    : { left: `calc(${center(hovered)}% + 16px)` }
                }
              >
                <p className="text-ink font-semibold">{hovered === 0 ? 'Hôm nay' : `Sau ${hovered} tháng`}</p>
                {series.map(({ label, values, color }) => (
                  <p key={label} className="mt-1 flex items-center gap-2">
                    <span className={cn('size-2.5', color)} />
                    {label}
                    <span className="text-ink ml-auto pl-3 font-semibold">{formatMillions(values[hovered] ?? 0)}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
          <div className="relative mt-3 h-5">
            {Array.from({ length: Math.ceil(monthCount / 12) }, (_, year) => year * 12).map((month) => (
              <span
                key={month}
                className={cn('absolute whitespace-nowrap', month > 0 && '-translate-x-1/2')}
                style={{ left: month === 0 ? 0 : `${center(month)}%` }}
              >
                {month === 0 ? 'Hôm nay' : `${month} tháng`}
              </span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}
