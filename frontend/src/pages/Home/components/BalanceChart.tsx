import { useState, type PointerEvent } from 'react';
import { formatMillions } from '@/utils/format';

interface Series {
  label: string;
  values: number[];
}

interface BalanceChartProps {
  title: string;
  /** Muted, dashed reference line. */
  baseline: Series;
  /** Accent line the reader should follow. */
  highlight: Series;
}

const GRID_STEPS = 4;

/** Round an axis step up to 1, 2, 2.5 or 5 times a power of ten. */
function niceStep(rough: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  return ([1, 2, 2.5, 5].find((factor) => factor * magnitude >= rough) ?? 10) * magnitude;
}

export default function BalanceChart({ title, baseline, highlight }: BalanceChartProps) {
  const [month, setMonth] = useState<number | null>(null);

  const lastMonth = Math.max(baseline.values.length, highlight.values.length) - 1;
  const step = niceStep(Math.max(...baseline.values, ...highlight.values) / GRID_STEPS);
  const top = step * GRID_STEPS;
  const gridValues = Array.from({ length: GRID_STEPS + 1 }, (_, index) => top - index * step);
  const monthStep = Math.max(6, Math.ceil(lastMonth / 5 / 6) * 6);
  const monthTicks = Array.from({ length: Math.floor(lastMonth / monthStep) + 1 }, (_, index) => index * monthStep);

  const x = (index: number) => (index / lastMonth) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  const points = (values: number[]) => values.map((value, index) => `${x(index)},${y(value)}`).join(' ');

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left) / bounds.width;
    setMonth(Math.round(Math.min(1, Math.max(0, ratio)) * lastMonth));
  };

  const series = [
    { ...highlight, dot: 'bg-accent', swatch: 'border-accent' },
    { ...baseline, dot: 'bg-mark-muted', swatch: 'border-mark-muted border-dashed' },
  ];

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <span className="text-ink font-semibold">{title}</span>
        <span className="flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem]">
          {series.map(({ label, swatch }) => (
            <span key={label} className="flex items-center gap-2">
              <span aria-hidden className={`w-5 border-t-2 ${swatch}`} />
              {label}
            </span>
          ))}
        </span>
      </figcaption>

      <div aria-hidden className="mt-6 flex gap-3 text-xs tabular-nums">
        <div className="flex h-64 flex-col justify-between text-right">
          {gridValues.map((value) => (
            <span key={value} className="flex h-0 items-center justify-end whitespace-nowrap">
              {value === 0 ? '0' : formatMillions(value)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            className="relative h-64 touch-pan-y"
            onPointerMove={onPointerMove}
            onPointerDown={onPointerMove}
            onPointerLeave={() => setMonth(null)}
          >
            {gridValues.map((value) => (
              <div key={value} className="border-line absolute inset-x-0 border-t" style={{ top: `${y(value)}%` }} />
            ))}
            <svg
              className="absolute inset-0 size-full overflow-visible"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <polyline
                points={points(baseline.values)}
                className="stroke-mark-muted"
                fill="none"
                strokeWidth={2}
                strokeDasharray="6 5"
                vectorEffect="non-scaling-stroke"
              />
              <polyline
                points={points(highlight.values)}
                className="stroke-accent"
                fill="none"
                strokeWidth={2.5}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {month !== null && month <= lastMonth && (
              <>
                <div className="bg-mark-muted absolute inset-y-0 w-px" style={{ left: `${x(month)}%` }} />
                {series.map(({ label, values, dot }) => (
                  <span
                    key={label}
                    className={`border-canvas absolute size-3 -translate-1/2 rounded-full border-2 ${dot}`}
                    style={{ left: `${x(month)}%`, top: `${y(values[month] ?? 0)}%` }}
                  />
                ))}
                <div
                  className="border-line bg-canvas rounded-control pointer-events-none absolute top-0 z-10 w-max border px-3 py-2 shadow-sm"
                  style={
                    month > lastMonth / 2
                      ? { right: `calc(${100 - x(month)}% + 12px)` }
                      : { left: `calc(${x(month)}% + 12px)` }
                  }
                >
                  <p className="text-ink font-semibold">Tháng {month}</p>
                  {series.map(({ label, values, dot }) => (
                    <p key={label} className="mt-1 flex items-center gap-2">
                      <span className={`size-2 rounded-full ${dot}`} />
                      {label}
                      <span className="text-ink ml-auto pl-3 font-medium">{formatMillions(values[month] ?? 0)}</span>
                    </p>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="relative mt-3 h-5">
            {monthTicks.map((tick) => (
              <span
                key={tick}
                className={`absolute whitespace-nowrap ${tick === 0 ? '' : '-translate-x-1/2'}`}
                style={{ left: `${x(tick)}%` }}
              >
                {tick === 0 ? 'Tháng 0' : tick}
              </span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}
